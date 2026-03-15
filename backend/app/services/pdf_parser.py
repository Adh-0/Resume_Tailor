import asyncio
import io

import pdfplumber


def _sync_extract(data: bytes) -> str:
    with pdfplumber.open(io.BytesIO(data)) as pdf:
        pages = [page.extract_text() or "" for page in pdf.pages]
    return "\n".join(pages).strip()


async def extract_text_from_pdf(file_bytes: bytes) -> str:
    return await asyncio.to_thread(_sync_extract, file_bytes)
