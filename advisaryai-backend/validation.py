# backend/validation.py
import uuid
from store import now_iso

def _id(prefix="val"):
    return f"{prefix}_{uuid.uuid4().hex[:10]}"

def validate_artifact(request_item: dict, artifact_meta: dict):
    """
    artifact_meta can include flags like:
    { "cropped": true, "blurry": false, "missing_pages": true, "dated_within_3_months": false }
    """
    required = request_item.get("required_fields", [])
    missing = []

    # Map common required_fields to meta flags (hackathon-friendly)
    field_to_meta = {
        "expiry_date_visible": "expiry_date_visible",
        "photo_page": "photo_page",
        "address_visible": "address_visible",
        "dated_within_3_months": "dated_within_3_months",
        "signature_present": "signature_present",
        "date_present": "date_present",
        "matches_name": "matches_name",
        "name_match": "name_match"
    }

    for f in required:
        meta_key = field_to_meta.get(f)
        if meta_key:
            if artifact_meta.get(meta_key) is not True:
                missing.append(f)

    # Generic quality checks
    issues = []
    if artifact_meta.get("blurry") is True:
        issues.append("image_blurry")
    if artifact_meta.get("cropped") is True:
        issues.append("image_cropped")
    if artifact_meta.get("missing_pages") is True:
        issues.append("missing_pages")

    if missing:
        result = "partial"
    elif issues:
        result = "fail"
    else:
        result = "pass"

    return {
        "validation_id": _id(),
        "request_id": request_item["request_id"],
        "result": result,
        "missing": missing,
        "issues": issues,
        "notes": artifact_meta.get("notes", ""),
        "validated_at": now_iso()
    }
