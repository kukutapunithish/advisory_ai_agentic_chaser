# backend/agent.py
from datetime import datetime
from store import now_iso
from rules import next_due_date, risk_level
from templates import draft_client_email, draft_provider_email
import uuid

TERMINAL = {"validated", "closed", "failed"}

def _uuid(prefix):
    return f"{prefix}_{uuid.uuid4().hex[:10]}"

def run_agent(db: dict):
    today = datetime.utcnow()

    # find requests needing action
    actionable = []
    for r in db["requests"]:
        if r["status"] in TERMINAL:
            continue
        due = r.get("next_action_due_at")
        if not due:
            actionable.append(r)
        else:
            due_dt = datetime.fromisoformat(due.replace("Z",""))
            if due_dt <= today:
                actionable.append(r)

    actions_created = []

    # group client requests by client+case so you send ONE consolidated email
    client_groups = {}
    provider_groups = {}

    for r in actionable:
        r["risk_level"] = risk_level(r, today)
        if r["subject_type"] == "client":
            key = (r["case_id"], r["subject_id"])
            client_groups.setdefault(key, []).append(r)
        else:
            key = (r["case_id"], r["subject_id"])
            provider_groups.setdefault(key, []).append(r)

    # create consolidated client drafts
    for (case_id, client_id), reqs in client_groups.items():
        client = next(c for c in db["clients"] if c["client_id"] == client_id)
        attempt = max([x.get("attempt_count", 1) for x in reqs])
        tone, subject, body = draft_client_email(client["full_name"], reqs, attempt)

        action = {
            "action_id": _uuid("act"),
            "plan_id": None,
            "case_id": case_id,
            "request_ids": [x["request_id"] for x in reqs],
            "action_type": "draft_email",
            "requires_approval": True,
            "status": "pending_approval",
            "priority": "high" if any(x["risk_level"] == "high" for x in reqs) else "medium",
            "payload": {
                "to": client["email"],
                "subject": subject,
                "body": body
            },
            "tone_tag": tone,
            "created_at": now_iso(),
            "reasoning_tags": ["due_now", "consolidated"],
                "case_context": {
                    "client_id": client["client_id"],
                    "client_name": client["full_name"],
                    "case_id": case_id,
                    "case_type": next(c["case_type"] for c in db["cases"] if c["case_id"] == case_id)
                },
                "action_reason": {
                    "why_now": "Next action due",
                    "risk_level": max(r["risk_level"] for r in reqs),
                    "items_blocking": [r["item_name"] for r in reqs]
                }
        }
        db["actions"].append(action)
        actions_created.append(action)

    # provider drafts (one per provider+case)
    for (case_id, provider_id), reqs in provider_groups.items():
        provider = next(p for p in db["providers"] if p["provider_id"] == provider_id)
        attempt = max([x.get("attempt_count", 1) for x in reqs])
        ref = f"{case_id}/{provider_id}"
        tone, subject, body = draft_provider_email(provider["name"], ref, attempt)

        action = {
            "action_id": _uuid("act"),
            "plan_id": None,
            "case_id": case_id,
            "request_ids": [x["request_id"] for x in reqs],
            "action_type": "draft_email",
            "requires_approval": True,
            "status": "pending_approval",
            "priority": "high" if any(x["risk_level"] == "high" for x in reqs) else "medium",
            "payload": {"to": "servicing@" + provider["name"].replace(" ", "").lower() + ".co.uk",
                        "subject": subject,
                        "body": body},
            "tone_tag": tone,
            "created_at": now_iso(),
            "reasoning_tags": ["sla_breached"] if any(x["status"] == "overdue" for x in reqs) else ["due_now"],
            "case_context": {
        "client_id": client["client_id"],
        "client_name": client["full_name"],
        "case_id": case_id,
        "case_type": next(c["case_type"] for c in db["cases"] if c["case_id"] == case_id)
    },
    "action_reason": {
        "why_now": "Next action due",
        "risk_level": max(r["risk_level"] for r in reqs),
        "items_blocking": [r["item_name"] for r in reqs]
    }
        }
        db["actions"].append(action)
        actions_created.append(action)

    # create a plan record
    plan = {
        "plan_id": _uuid("plan"),
        "generated_at": now_iso(),
        "summary": f"Created {len(actions_created)} draft actions",
        "action_ids": [a["action_id"] for a in actions_created]
    }
    db["plans"].append(plan)

    # link actions to plan
    for a in actions_created:
        a["plan_id"] = plan["plan_id"]

    return plan
