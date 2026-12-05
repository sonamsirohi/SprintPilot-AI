from pydantic import BaseModel


class DocumentUploadResponse(BaseModel):

    message: str
    document_id: int
    filename: str
    chunks_created: int


class DocumentQuestionRequest(BaseModel):

    project_id: int
    document_id: int
    message: str


class DocumentQuestionResponse(BaseModel):

    answer: str


class DocumentResponse(BaseModel):

    id: int
    project_id: int
    filename: str
    file_type: str
    size: str
    uploaded: str
    status: str
    chunks_created: int