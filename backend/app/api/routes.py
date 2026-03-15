import json
from typing import AsyncGenerator

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from sqlmodel import select

from app.agents.graph import app_graph
from app.api.deps import SessionDep
from app.models.schemas import TailorJob
from app.services.pdf_parser import extract_text_from_pdf

router = APIRouter()

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


@router.post("/api/tailor")
async def tailor_resume(
    session: SessionDep,
    file: UploadFile = File(...),
    job_description: str = Form(...),
) -> StreamingResponse:
    # --- Validate file ---
    if file.content_type not in ("application/pdf", "application/octet-stream"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File exceeds 5 MB limit.")
    if not file_bytes[:4] == b"%PDF":
        raise HTTPException(status_code=400, detail="File does not appear to be a valid PDF.")

    # --- Persist job row ---
    job = TailorJob(status="running")
    session.add(job)
    await session.commit()
    await session.refresh(job)
    job_id = job.id

    raw_text = await extract_text_from_pdf(file_bytes)
    if not raw_text.strip():
        raise HTTPException(status_code=422, detail="Could not extract text from PDF (scanned image?).")

    initial_state = {
        "raw_resume_text": raw_text,
        "target_job_description": job_description,
        "parsed_resume_json": {},
        "exact_yoe": 0.0,
        "missing_skills": [],
        "match_score": 0,
        "draft_bullets": {},
        "corrections_log": [],
        "is_approved": False,
        "iteration_count": 0,
    }

    async def event_generator() -> AsyncGenerator[str, None]:
        final_state: dict = {}
        try:
            async for chunk in app_graph.astream(initial_state):
                for node_name, state_update in chunk.items():
                    final_state.update(state_update)
                    payload = json.dumps({"node": node_name, "status": f"Completed {node_name}"})
                    yield f"data: {payload}\n\n"

            # Persist result
            async with session.begin_nested():
                result = await session.get(TailorJob, job_id)
                if result:
                    result.status = "done"
                    result.result_json = json.dumps(final_state.get("draft_bullets", {}))
                    session.add(result)
            await session.commit()

            yield f"data: {json.dumps({'event': 'done', 'job_id': job_id, 'result': final_state})}\n\n"

        except Exception as exc:
            async with session.begin_nested():
                result = await session.get(TailorJob, job_id)
                if result:
                    result.status = "error"
                    session.add(result)
            await session.commit()
            yield f"data: {json.dumps({'event': 'error', 'detail': str(exc)})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.get("/api/jobs/{job_id}")
async def get_job(job_id: int, session: SessionDep):
    job = await session.get(TailorJob, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")
    return job
