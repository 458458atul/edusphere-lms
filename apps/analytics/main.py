from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict
from datetime import datetime, timezone

app = FastAPI(title="EduSphere Analytics Service")

# --- Pydantic Models ---
class GradeRequest(BaseModel):
    correct_answers: int
    total_questions: int
    passing_score: int

class GradeResponse(BaseModel):
    score_percentage: float
    passed: bool

class LearnerProgress(BaseModel):
    learner_id: str
    name: str
    completed_lessons: int
    total_lessons: int
    last_active: datetime

# --- Endpoints ---

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "analytics"}

@app.post("/api/v1/grade", response_model=GradeResponse)
def calculate_grade(data: GradeRequest):
    if data.total_questions == 0:
        raise HTTPException(status_code=400, detail="Total questions cannot be zero")
    
    # Deterministic MCQ Grading (Assessment 05)
    score = (data.correct_answers / data.total_questions) * 100
    passed = score >= data.passing_score
    
    return GradeResponse(
        score_percentage=round(score, 2),
        passed=passed
    )

@app.post("/api/v1/analytics/at-risk")
def at_risk_learners(learners: List[LearnerProgress]):
    # Transparent rules: 7 din se inactive ya 50% se kam progress (Assessment 06)
    at_risk = []
    now = datetime.now(timezone.utc)
    
    for learner in learners:
        days_inactive = (now - learner.last_active).days
        progress_pct = (learner.completed_lessons / learner.total_lessons) * 100 if learner.total_lessons > 0 else 0
        
        reasons = []
        if days_inactive > 7:
            reasons.append(f"Inactive for {days_inactive} days")
        if progress_pct < 50:
            reasons.append(f"Low progress ({progress_pct:.1f}%)")
            
        if reasons:
            at_risk.append({
                "learner_id": learner.learner_id,
                "name": learner.name,
                "reasons": reasons
            })
            
    return {"at_risk_count": len(at_risk), "learners": at_risk}