# backend/document_ai.py
import uuid
from store import now_iso

def _id():
    return f"val_{uuid.uuid4().hex[:10]}"

def document_qa_agent(request_item: dict, client: dict, extracted_text: str):
    """
    Hackathon mode:
    - pretend this is an AI agent
    - produce structured output + evidence lines
    - use simple heuristics for now (keywords), but format like LLM output
    """
    required = request_item.get("required_fields", [])
    missing = []
    issues = []
    evidence = []

    text = (extracted_text or "").lower()
    name_ok = client["full_name"].split(" ")[0].lower() in text or client["full_name"].lower() in text
    if "name_match" in required and not name_ok:
        missing.append("name_match")
        issues.append("name_mismatch")
        evidence.append("Client name not found in document text.")

    if "address_visible" in required and "address" not in text and "street" not in text:
        missing.append("address_visible")
        issues.append("address_not_detected")
        evidence.append("No clear address line detected.")

    if "dated_within_3_months" in required:
        # hack: if text contains "old statement" flag it
        if "2025" in text:
            missing.append("dated_within_3_months")
            issues.append("statement_date_older_than_3_months")
            evidence.append("Detected date suggests statement is older than 3 months.")

    # generic quality
    if "blurry" in text or "unreadable" in text:
        issues.append("low_quality_scan")
        evidence.append("Document appears unreadable/low quality.")

    if missing:
        result = "partial"
        confidence = 0.82
    elif issues:
        result = "fail"
        confidence = 0.75
    else:
        result = "pass"
        confidence = 0.9

    suggested = "Thanks — that looks good."
    if result != "pass":
        suggested = "Thanks — we still need a clearer/correct version. " \
                    "Please resend addressing the missing items."

    return {
        "validation_id": _id(),
        "request_id": request_item["request_id"],
        "result": result,
        "missing_fields": missing,
        "issues": issues,
        "confidence": confidence,
        "evidence": evidence[:4],
        "suggested_client_message": suggested,
        "validated_at": now_iso()
    }
