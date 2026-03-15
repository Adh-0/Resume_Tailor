import operator
from typing import Annotated, Any, Dict, List, TypedDict

from pydantic import BaseModel


class JobEntry(BaseModel):
    title: str
    company: str
    start_date: str   # YYYY-MM
    end_date: str     # YYYY-MM or "present"
    bullets: List[str]
    skills: List[str]


class ResumeSchema(BaseModel):
    name: str
    jobs: List[JobEntry]
    education: List[str]
    all_skills: List[str]


class AgentState(TypedDict):
    raw_resume_text: str
    target_job_description: str
    parsed_resume_json: Dict[str, Any]
    exact_yoe: float
    missing_skills: List[str]
    match_score: int
    draft_bullets: Dict[str, List[str]]          # job title → rewritten bullets
    corrections_log: Annotated[List[str], operator.add]
    is_approved: bool
    iteration_count: int
