# backend/app.py
from flask import Flask, jsonify, request
from flask_cors import CORS
from store import get_db, save_db, now_iso
from agent import run_agent
from datetime import datetime
from rules import next_due_date
import uuid
from bootstrap import ensure_db
from validation import validate_artifact
import uuid
from intelligence import compute_request_intelligence
from datetime import datetime
from document_ai import document_qa_agent
from flask import abort


app = Flask(__name__)
CORS(app)

TERMINAL = {"validated", "closed", "failed"}

@app.get("/api/system/status")
def system_status():
    db = get_db()
    last_plan = db["plans"][-1] if db.get("plans") else None

    return jsonify({
        "last_run": last_plan["generated_at"] if last_plan else None,
        "drafts_generated": len(last_plan["action_ids"]) if last_plan else 0,
        "status": "operational"
    })



@app.get("/api/dashboard")
def dashboard():
    db = get_db()
    now = datetime.utcnow()

    enriched = [
        compute_request_intelligence(r, now)
        for r in db["requests"]
        if r["status"] not in {"validated", "closed", "failed"}
    ]

    counts = {
        "at_risk": sum(1 for r in enriched if r["bucket"] == "at_risk"),
        "overdue": sum(1 for r in enriched if r["bucket"] == "overdue"),
        "waiting_client": sum(1 for r in enriched if r["bucket"] == "waiting_client"),
        "waiting_provider": sum(1 for r in enriched if r["bucket"] == "waiting_provider"),
    }

    # Opportunity feed = highest priority first
    feed = sorted(enriched, key=lambda r: r["priority_score"], reverse=True)

    return jsonify({
        "counts": counts,
        "feed": feed[:25]
    })


@app.get("/api/cases")
def list_cases():
    db = get_db()
    return jsonify(db["cases"])


@app.get("/api/cases/<case_id>")
def case_detail(case_id):
    db = get_db()

    # guard against bad frontend params
    if not case_id or case_id == "undefined" or case_id == "null":
        return jsonify({"error": "case_id missing"}), 400

    case = next((c for c in db.get("cases", []) if c.get("case_id") == case_id), None)
    if not case:
        return jsonify({"error": "case not found", "case_id": case_id}), 404

    requests = [r for r in db.get("requests", []) if r.get("case_id") == case_id]
    interactions = [i for i in db.get("interactions", []) if i.get("case_id") == case_id]
    validations = [
        v for v in db.get("validations", [])
        if v.get("request_id") in {r.get("request_id") for r in requests}
    ]
    actions = [
        a for a in db.get("actions", [])
        if a.get("case_id") == case_id and a.get("status") == "pending_approval"
    ]

    return jsonify({
        "case": case,
        "requests": requests,
        "interactions": interactions,
        "validations": validations,
        "pending_actions": actions
    })


@app.post("/api/agent/run")
def agent_run():
    db = get_db()
    plan = run_agent(db)
    save_db(db)
    return jsonify(plan)

@app.get("/api/actions")
def list_actions():
    db = get_db()
    pending = [
        a for a in db["actions"]
        if a["status"] == "pending_approval"
    ]

    # Sort: high priority first, newest first
    pending.sort(
        key=lambda a: (
            {"low": 1, "medium": 2, "high": 3}.get(a["priority"], 1),
            a["created_at"]
        ),
        reverse=True
    )

    return jsonify(pending)

@app.post("/api/actions/<action_id>/approve")
def approve_action(action_id):
    db = get_db()
    action = next((a for a in db["actions"] if a["action_id"] == action_id), None)
    if not action:
        return jsonify({"error": "Action not found"}), 404

    action["status"] = "sent"
    action["sent_at"] = now_iso()

    # Log interaction
    interaction = {
        "interaction_id": f"int_{uuid.uuid4().hex[:8]}",
        "case_id": action["case_id"],
        "direction": "outbound",
        "channel": "email",
        "to": action["payload"]["to"],
        "subject": action["payload"]["subject"],
        "body": action["payload"]["body"],
        "created_at": now_iso(),
        "status": "sent",
        "linked_request_ids": action["request_ids"]
    }
    db["interactions"].append(interaction)

    # Advance each request item
    now_dt = datetime.utcnow()
    for rid in action["request_ids"]:
        r = next(req for req in db["requests"] if req["request_id"] == rid)
        r["attempt_count"] += 1
        r["last_action_at"] = now_iso()

        # Overdue logic
        if r["next_action_due_at"] and r["next_action_due_at"] < now_iso():
            r["status"] = "overdue"

    save_db(db)
    return jsonify({"ok": True})



@app.post("/api/artifacts/mock_upload")
def mock_upload():
    db = get_db()
    payload = request.get_json()

    request_id = payload["request_id"]
    extracted_text = payload.get("extracted_text", "")

    req_item = next(r for r in db["requests"] if r["request_id"] == request_id)
    client = next(c for c in db["clients"] if c["client_id"] == req_item["subject_id"])

    # AI agent validation
    validation = document_qa_agent(req_item, client, extracted_text)
    db.setdefault("validations", []).append(validation)

    # Update request state
    if validation["result"] == "pass":
        req_item["status"] = "validated"
        req_item["status_reason"] = "Document accepted"
    else:
        req_item["status"] = "partially_received"
        req_item["status_reason"] = f"Missing: {validation['missing_fields']}"

    save_db(db)
    return jsonify(validation)





if __name__ == "__main__":
    ensure_db()
    app.run(port=5001, debug=True)
