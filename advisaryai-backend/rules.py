# backend/rules.py
from datetime import datetime, timedelta

CLIENT_CADENCE_DAYS = [7, 7, 7, 7]      # attempt 1->2, 2->3...
PROVIDER_CADENCE_DAYS = [5, 5, 7, 7, 7]
MAX_ATTEMPTS_DEFAULT = 4

def next_due_date(subject_type: str, attempt_count: int, from_date: datetime):
    if subject_type == "client":
        days = CLIENT_CADENCE_DAYS[min(attempt_count-1, len(CLIENT_CADENCE_DAYS)-1)]
    else:
        days = PROVIDER_CADENCE_DAYS[min(attempt_count-1, len(PROVIDER_CADENCE_DAYS)-1)]
    return from_date + timedelta(days=days)

def risk_level(request_item, today: datetime) -> str:
    deadline = request_item.get("deadline_at")
    if not deadline:
        return "low"
    d = datetime.fromisoformat(deadline.replace("Z",""))
    days_left = (d - today).days
    if days_left <= 3:
        return "high"
    if days_left <= 10:
        return "medium"
    return "low"
