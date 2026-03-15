import json
from typing import Any, Dict

from langchain_core.messages import HumanMessage, SystemMessage

from app.agents.state import AgentState, ResumeSchema
from app.agents.tools import calculate_clean_yoe
from app.core.llm import get_llm


def _llm_json(role: str, system: str, user: str) -> Dict[str, Any]:
    llm = get_llm(role)  # type: ignore[arg-type]
    messages = [SystemMessage(content=system), HumanMessage(content=user)]
    response = llm.invoke(messages)
    text = response.content.strip()
    # Strip markdown code fences if the model wrapped the JSON
    if text.startswith("```"):
        text = text.split("```")[1]
        if text.startswith("json"):
            text = text[4:]
    return json.loads(text.strip())


# ---------------------------------------------------------------------------
# Node 1 — Extractor
# ---------------------------------------------------------------------------
def extract_node(state: AgentState) -> Dict[str, Any]:
    system = (
        "You are a precise resume parser. Return ONLY valid JSON matching this schema exactly:\n"
        + ResumeSchema.model_json_schema().__str__()
        + "\nDo not add commentary. Do not wrap in markdown."
    )
    user = f"Parse this resume:\n\n{state['raw_resume_text']}"

    raw = _llm_json("fast", system, user)
    parsed = ResumeSchema.model_validate(raw)

    date_ranges = [
        (job["start_date"], job["end_date"])
        for job in raw.get("jobs", [])
    ]
    yoe = calculate_clean_yoe(date_ranges)

    return {
        "parsed_resume_json": parsed.model_dump(),
        "exact_yoe": yoe,
    }


# ---------------------------------------------------------------------------
# Node 2 — Auditor
# ---------------------------------------------------------------------------
def audit_node(state: AgentState) -> Dict[str, Any]:
    system = (
        "You are a technical recruiter. Compare the candidate's skills to the job requirements.\n"
        "Return ONLY valid JSON: {\"missing_skills\": [\"...\"], \"match_score\": <0-100>}\n"
        "match_score is a percentage of how well the resume already matches the JD."
    )
    resume_skills = state["parsed_resume_json"].get("all_skills", [])
    user = (
        f"Candidate skills: {json.dumps(resume_skills)}\n\n"
        f"Job description:\n{state['target_job_description']}"
    )

    result = _llm_json("fast", system, user)
    return {
        "missing_skills": result.get("missing_skills", []),
        "match_score": int(result.get("match_score", 0)),
    }


# ---------------------------------------------------------------------------
# Node 3 — Copywriter
# ---------------------------------------------------------------------------
def copywrite_node(state: AgentState) -> Dict[str, Any]:
    system = (
        "You are an expert resume copywriter. Rewrite the resume bullet points to better match "
        "the job description by naturally weaving in the missing skills where they are genuinely "
        "supported by the candidate's actual experience. Never invent facts.\n"
        "Return ONLY valid JSON: {\"<job_title>\": [\"bullet1\", \"bullet2\", ...], ...}"
    )

    jobs = state["parsed_resume_json"].get("jobs", [])
    jobs_summary = json.dumps([
        {"title": j["title"], "company": j["company"], "bullets": j["bullets"]}
        for j in jobs
    ])

    corrections = state.get("corrections_log", [])
    correction_note = ""
    if corrections:
        correction_note = f"\n\nPrevious fact-check failures to avoid:\n" + "\n".join(corrections)

    user = (
        f"Missing skills to incorporate: {json.dumps(state['missing_skills'])}\n\n"
        f"Original bullets:\n{jobs_summary}\n\n"
        f"Job description:\n{state['target_job_description']}"
        + correction_note
    )

    result = _llm_json("smart", system, user)
    return {
        "draft_bullets": result,
        "iteration_count": state.get("iteration_count", 0) + 1,
    }


# ---------------------------------------------------------------------------
# Node 4 — Fact Checker
# ---------------------------------------------------------------------------
def factcheck_node(state: AgentState) -> Dict[str, Any]:
    system = (
        "You are a fact-checker. Compare the rewritten resume bullets to the original resume text. "
        "Identify any bullet that makes a claim NOT supported by the original text (hallucination).\n"
        "Return ONLY valid JSON: {\"approved\": true/false, \"issues\": [\"description of hallucination\", ...]}"
    )
    user = (
        f"Original resume text:\n{state['raw_resume_text']}\n\n"
        f"Rewritten bullets:\n{json.dumps(state['draft_bullets'])}"
    )

    result = _llm_json("smart", system, user)
    approved = bool(result.get("approved", False))
    issues = result.get("issues", [])

    return {
        "is_approved": approved,
        "corrections_log": issues,   # operator.add reducer appends these
    }
