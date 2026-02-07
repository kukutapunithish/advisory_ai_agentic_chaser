# backend/templates.py
def draft_client_email(client_name: str, items: list, attempt: int):
    if attempt == 1:
        tone = "friendly"
        opener = f"Hi {client_name},\n\nTo keep everything on track, could you please send the items below?"
    elif attempt == 2:
        tone = "clear"
        opener = f"Hi {client_name},\n\nJust a quick reminder — we’re still missing the items below to progress your case."
    else:
        tone = "firm"
        opener = f"Hi {client_name},\n\nWe’re now close to the deadline for progressing this. Please send the items below as soon as you can."

    checklist = "\n".join([f"- {x['item_name']}" for x in items])
    body = (
        f"{opener}\n\n{checklist}\n\n"
        "If it’s easier, reply to this email with photos/PDFs attached.\n"
        "Thanks,\nYour advisory team"
    )
    return tone, "Documents needed to progress your case", body

def draft_provider_email(provider_name: str, ref: str, attempt: int):
    tone = "professional"
    subject = f"Chasing outstanding information – ref {ref}"
    if attempt <= 2:
        body = (
            f"Hello {provider_name},\n\n"
            f"Please can you confirm the status of our request (ref {ref}). "
            "We submitted the LOA and are awaiting the requested information.\n\n"
            "Kind regards,\nAdviser Support"
        )
    else:
        body = (
            f"Hello {provider_name},\n\n"
            f"This is now overdue. Please provide an update on ref {ref} today, "
            "or confirm what is required to progress.\n\n"
            "Kind regards,\nAdviser Support"
        )
    return tone, subject, body
