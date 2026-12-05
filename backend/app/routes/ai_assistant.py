from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)

from sqlalchemy.orm import Session
from fastapi.responses import PlainTextResponse

from openai import OpenAI

from app.database import get_db

from app.models.project import Project
from app.models.task import Task
from app.models.sprint import Sprint

from app.models.document import (
    Document,
    DocumentChunk
)

from app.schemas.ai_assistant import (
    ChatRequest,
    ChatResponse
)

from app.schemas.document import (
    DocumentQuestionRequest,
    DocumentQuestionResponse
)

from app.utils.document_processor import (
    extract_text_from_file,
    split_text
)

import os
import tempfile
import json

import numpy as np

from dotenv import load_dotenv


load_dotenv()


router = APIRouter(
    prefix="/api/ai-assistant",
    tags=["AI Assistant"]
)


api_key = os.getenv("OPENAI_API_KEY")


if not api_key:

    raise RuntimeError(
        "OPENAI_API_KEY is not configured "
        "in the .env file."
    )


client = OpenAI(
    api_key=api_key
)



# =========================================================
# COSINE SIMILARITY
# =========================================================

def cosine_similarity(
    vector_a,
    vector_b
):

    a = np.array(vector_a)

    b = np.array(vector_b)

    denominator = (
        np.linalg.norm(a)
        * np.linalg.norm(b)
    )

    if denominator == 0:

        return 0.0

    return float(
        np.dot(a, b)
        / denominator
    )


# =========================================================
# NORMAL PROJECT AI CHAT
# =========================================================

@router.post(
    "/chat",
    response_model=ChatResponse
)
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db)
):

    project = (
        db.query(Project)
        .filter(
            Project.id == request.project_id
        )
        .first()
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )


    tasks = (
        db.query(Task)
        .filter(
            Task.project_id == project.id
        )
        .all()
    )


    sprints = (
        db.query(Sprint)
        .filter(
            Sprint.project_id == project.id
        )
        .all()
    )


    task_context = []

    for task in tasks:

        task_context.append({
            "title": task.title,
            "description": task.description,
            "status": task.status,
            "priority": task.priority,
            "story_points": task.story_points,
            "sprint": task.sprint
        })


    sprint_context = []

    for sprint in sprints:

        sprint_context.append({
            "name": sprint.name,
            "duration": sprint.duration,
            "start_date": (
                str(sprint.start_date)
                if sprint.start_date
                else None
            ),
            "end_date": (
                str(sprint.end_date)
                if sprint.end_date
                else None
            ),
            "goal": sprint.goal,
            "planned_story_points":
                sprint.planned_story_points,
            "status": sprint.status,
            "is_active": sprint.is_active
        })


    project_context = {

        "name": project.name,

        "description":
            project.description,

        "project_type":
            project.project_type,

        "methodology":
            project.methodology,

        "start_date": (
            str(project.start_date)
            if project.start_date
            else None
        ),

        "target_end_date": (
            str(project.target_end_date)
            if project.target_end_date
            else None
        ),

        "priority":
            project.priority,

        "status":
            project.status,

        "tasks":
            task_context,

        "sprints":
            sprint_context
    }


    prompt = f"""
You are an AI project management assistant.

PROJECT INFORMATION:

{project_context}

USER QUESTION:

{request.message}

Instructions:

1. Answer primarily using the project information.
2. Use task information for task-related questions.
3. Use sprint information for sprint-related questions.
4. Do not invent project information.
5. If information is unavailable, say so clearly.
6. Give practical and concise answers.
7. Use a professional and friendly tone.
"""


    try:

        response = client.responses.create(
            model="gpt-5.6-luna",
            input=prompt
        )

        answer = response.output_text

    except Exception as e:

        print(
            "AI ASSISTANT ERROR:"
        )

        print(
            str(e)
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to generate AI response: "
                f"{str(e)}"
            )
        )


    return {
        "answer": answer
    }


# =========================================================
# DOCUMENT UPLOAD
# =========================================================

@router.post(
    "/upload"
)
async def upload_document(
    project_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    project = (
        db.query(Project)
        .filter(
            Project.id == project_id
        )
        .first()
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )


    allowed_types = {
        ".pdf",
        ".docx",
        ".txt"
    }


    file_extension = os.path.splitext(
        file.filename
    )[1].lower()


    if file_extension not in allowed_types:

        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported file format. "
                "Please attach a PDF, DOCX, or TXT file."
            )
        )


    temp_file_path = None


    try:

        file_content = await file.read()


        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=file_extension
        ) as temp_file:

            temp_file.write(
                file_content
            )

            temp_file_path = (
                temp_file.name
            )


        extracted_text = (
            extract_text_from_file(
                temp_file_path,
                file_extension
            )
        )


        if not extracted_text.strip():

            raise HTTPException(
                status_code=400,
                detail=(
                    "No readable text found "
                    "in the document."
                )
            )


        chunks = split_text(
            extracted_text
        )


        if not chunks:

            raise HTTPException(
                status_code=400,
                detail=(
                    "Unable to create "
                    "document chunks."
                )
            )


        # Create embeddings

        embedding_response = (
            client.embeddings.create(
                model="text-embedding-3-small",
                input=chunks
            )
        )


        embeddings = [
            item.embedding
            for item in embedding_response.data
        ]


        # Create document

        new_document = Document(
            project_id=project_id,
            filename=file.filename,
            file_type=file_extension,
            content=extracted_text
        )


        db.add(new_document)

        db.flush()


        # Store chunks

        for index, chunk in enumerate(chunks):

            new_chunk = DocumentChunk(
                document_id=new_document.id,
                chunk_text=chunk,
                embedding=json.dumps(
                    embeddings[index]
                )
            )

            db.add(new_chunk)


        db.commit()

        db.refresh(
            new_document
        )


        return {
            "message":
                "Document uploaded successfully",

            "document_id":
                new_document.id,

            "filename":
                file.filename,

            "chunks_created":
                len(chunks)
        }


    except HTTPException:

        db.rollback()

        raise


    except Exception as e:

        db.rollback()

        print(
            "DOCUMENT UPLOAD ERROR:"
        )

        print(
            str(e)
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to process document: "
                f"{str(e)}"
            )
        )


    finally:

        if (
            temp_file_path
            and os.path.exists(
                temp_file_path
            )
        ):

            os.remove(
                temp_file_path
            )


# =========================================================
# ASK QUESTION FROM ACTIVE DOCUMENT
# =========================================================

@router.post(
    "/ask-document",
    response_model=DocumentQuestionResponse
)
def ask_document(
    request: DocumentQuestionRequest,
    db: Session = Depends(get_db)
):

    # -----------------------------------------------------
    # Check project
    # -----------------------------------------------------

    project = (
        db.query(Project)
        .filter(
            Project.id == request.project_id
        )
        .first()
    )


    if not project:

        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )


    # -----------------------------------------------------
    # Check active document
    # -----------------------------------------------------

    document = (
        db.query(Document)
        .filter(
            Document.id ==
            request.document_id,

            Document.project_id ==
            request.project_id
        )
        .first()
    )


    if not document:

        raise HTTPException(
            status_code=404,
            detail="Document not found for this project."
        )


    # -----------------------------------------------------
    # Get chunks ONLY from this document
    # -----------------------------------------------------

    chunks = (
        db.query(DocumentChunk)
        .filter(
            DocumentChunk.document_id ==
            document.id
        )
        .all()
    )


    if not chunks:

        raise HTTPException(
            status_code=404,
            detail=(
                "No document chunks found."
            )
        )


    # -----------------------------------------------------
    # Create embedding for question
    # -----------------------------------------------------

    try:

        question_embedding_response = (
            client.embeddings.create(
                model="text-embedding-3-small",
                input=[request.message]
            )
        )

        question_embedding = (
            question_embedding_response
            .data[0]
            .embedding
        )

    except Exception as e:

        print(
            "QUESTION EMBEDDING ERROR:"
        )

        print(
            str(e)
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to create question "
                f"embedding: {str(e)}"
            )
        )


    # -----------------------------------------------------
    # Calculate similarity
    # -----------------------------------------------------

    scored_chunks = []


    for chunk in chunks:

        if not chunk.embedding:

            continue


        try:

            chunk_embedding = json.loads(
                chunk.embedding
            )

        except Exception:

            continue


        similarity = cosine_similarity(
            question_embedding,
            chunk_embedding
        )


        scored_chunks.append({

            "chunk_text":
                chunk.chunk_text,

            "similarity":
                similarity
        })


    if not scored_chunks:

        raise HTTPException(
            status_code=500,
            detail=(
                "No valid document embeddings "
                "were found."
            )
        )


    # -----------------------------------------------------
    # Sort by similarity
    # -----------------------------------------------------

    scored_chunks.sort(
        key=lambda item:
            item["similarity"],
        reverse=True
    )


    # -----------------------------------------------------
    # Select top 5 chunks
    # -----------------------------------------------------

    top_chunks = scored_chunks[:5]


    # -----------------------------------------------------
    # Create context
    # -----------------------------------------------------

    document_context = "\n\n".join(
        [
            (
                f"DOCUMENT EXCERPT {index + 1}:\n"
                f"{item['chunk_text']}"
            )

            for index, item
            in enumerate(top_chunks)
        ]
    )


    # -----------------------------------------------------
    # Ask OpenAI
    # -----------------------------------------------------

    prompt = f"""
You are an AI document assistant.

You are answering a question about:

DOCUMENT:
{document.filename}

Use ONLY the information contained
in the document excerpts below.

Do not invent information.

If the answer cannot be found in the
document, say:

"The answer is not available in
the uploaded document."

DOCUMENT EXCERPTS:

{document_context}

USER QUESTION:

{request.message}

Give a clear and concise answer.
"""


    try:

        response = client.responses.create(
            model="gpt-5.6-luna",
            input=prompt
        )

        answer = response.output_text

    except Exception as e:

        print(
            "DOCUMENT AI ERROR:"
        )

        print(
            str(e)
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to generate document "
                f"answer: {str(e)}"
            )
        )


    return {
        "answer": answer
    }

@router.get("/documents")
def get_documents(
    project_id: int,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    documents = (
        db.query(Document)
        .filter(Document.project_id == project_id)
        .order_by(Document.created_at.desc())
        .all()
    )

    result = []
    seen_filenames = set()

    for document in documents:

        filename_key = document.filename.strip().lower()

        # Do not show the same filename multiple times
        if filename_key in seen_filenames:
            continue

        seen_filenames.add(filename_key)

        chunks_count = (
            db.query(DocumentChunk)
            .filter(
                DocumentChunk.document_id == document.id
            )
            .count()
        )

        content_size = len(
            document.content.encode("utf-8")
        )

        if content_size < 1024:
            size = f"{content_size} B"
        elif content_size < 1024 * 1024:
            size = f"{content_size / 1024:.1f} KB"
        else:
            size = f"{content_size / (1024 * 1024):.1f} MB"

        uploaded = (
            document.created_at.strftime("%b %d, %Y")
            if document.created_at
            else "Unknown"
        )

        result.append({
            "id": document.id,
            "project_id": document.project_id,
            "filename": document.filename,
            "file_type": document.file_type.upper().replace(".", ""),
            "size": size,
            "uploaded": uploaded,
            "status": "Ready" if chunks_count > 0 else "Processing",
            "chunks_created": chunks_count
        })

    return result

@router.get("/documents/{document_id}/view")
def view_document(
    document_id: int,
    project_id: int,
    db: Session = Depends(get_db)
):
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.project_id == project_id
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return PlainTextResponse(
        content=document.content,
        media_type="text/plain"
    )