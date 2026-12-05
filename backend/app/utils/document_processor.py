from pathlib import Path

from pypdf import PdfReader
from docx import Document as DocxDocument


def extract_text_from_file(
    file_path: str,
    file_type: str
) -> str:

    file_type = file_type.lower()

    if file_type == ".pdf":

        reader = PdfReader(file_path)

        pages = []

        for page in reader.pages:

            text = page.extract_text()

            if text:
                pages.append(text)

        return "\n".join(pages)


    if file_type == ".docx":

        document = DocxDocument(file_path)

        paragraphs = []

        for paragraph in document.paragraphs:

            if paragraph.text.strip():
                paragraphs.append(
                    paragraph.text.strip()
                )

        return "\n".join(paragraphs)


    if file_type == ".txt":

        raw_bytes = Path(
            file_path
        ).read_bytes()

        # Detect UTF-16 files
        if raw_bytes.startswith(
            b"\xff\xfe"
        ) or raw_bytes.startswith(
            b"\xfe\xff"
        ):

            text = raw_bytes.decode(
                "utf-16"
            )

        else:

            try:
                text = raw_bytes.decode(
                    "utf-8"
                )

            except UnicodeDecodeError:

                text = raw_bytes.decode(
                    "utf-16"
                )

        # Remove any NUL characters
        text = text.replace(
            "\x00",
            ""
        )

        return text


    raise ValueError(
        "Unsupported file type. "
        "Supported types: PDF, DOCX and TXT."
    )


def split_text(
    text: str,
    chunk_size: int = 1200,
    overlap: int = 200
) -> list[str]:

    text = text.strip()

    if not text:
        return []

    chunks = []

    start = 0

    text_length = len(text)

    while start < text_length:

        end = start + chunk_size

        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        start += chunk_size - overlap

    return chunks