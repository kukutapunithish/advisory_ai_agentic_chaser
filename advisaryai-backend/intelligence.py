# backend/intelligence.py
from datetime import datetime

TERMINAL = {"validated", "closed", "failed"}

def compute_request_intelligence(req, now: datetime):
    """
    Adds derived fields used by the UI:
    - bucket
    - priority_score
    - is_overdue
    """
    status = req.get("status")
    subject = req.get("subject_type")

    # overdue
    is_overdue = status == "overdue"

    # bucket
    if subject == "client":
        bucket = "waiting_client"
    else:
        bucket = "waiting_provider"

    if req.get("risk_level") == "high":
        bucket = "at_risk"

    if is_overdue:
        bucket = "overdue"

    # priority score (simple + explainable)
    score = 0
    score += {"low": 1, "medium": 3, "high": 6}.get(req.get("risk_level"), 1)
    score += req.get("attempt_count", 1)
    if is_overdue:
        score += 5

    return {
        **req,
        "bucket": bucket,
        "priority_score": score,
        "is_overdue": is_overdue
    }
