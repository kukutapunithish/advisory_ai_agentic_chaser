# ChaserAI – Agentic Case Chasing for Financial Advisers

ChaserAI is an **agentic operations console** for financial advisers that automatically tracks missing information, validates documents, and prepares intelligent follow-ups — while keeping advisers firmly in control.

It is designed to reflect **real UK advisory workflows** (annual reviews, pension consolidation, KYC, provider chasing) without requiring live integrations.

---

## ✨ What problem does this solve?

Advisers spend a huge amount of time chasing:
- clients for missing KYC / fact-find documents
- providers for valuations, transfer values, and policy details
- partially completed or incorrect paperwork

This work is:
- repetitive
- error-prone
- hard to track
- rarely visible until a case stalls

**ChaserAI models this reality explicitly**, treating every missing item as a stateful request and using agentic logic to decide what should happen next.

---

## 🧠 Core idea

> “At any moment, the system knows exactly what is blocking each case, why it’s blocked, and what the best next action is.”

ChaserAI:
- models each missing item as a **Request Item**
- tracks its state (requested, overdue, partially received, validated)
- validates documents using an **AI-style Document QA agent**
- drafts **targeted follow-ups** instead of generic reminders
- presents all outbound communication for **human approval**

---

## 🖥️ Product overview

### Dashboard
- At-risk, overdue, waiting-on-client, waiting-on-provider counts
- Prioritised “opportunity feed” of blockers
- One-click **Run Chaser** to generate follow-ups

### Case Detail
- Checklist of all required items for the case
- Clear status, risk, and deadlines
- Full interaction timeline (emails, uploads, system actions)

### Document Validation
- Uploaded documents are checked for completeness and issues
- Supports partial acceptance (e.g. “expiry date cropped”)
- Produces evidence + suggested follow-up wording

### Approval Queue
- AI-generated drafts grouped by case and recipient
- Adviser reviews, edits, approves, or rejects
- Full audit trail retained

---

## 🏗️ Tech stack

### Frontend
- **Next.js (App Router)**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui**
- **@tanstack/react-query**

### Backend
- **Python**
- **Flask**
- **Gunicorn**
- JSON-based demo datastore (no external DB required)

### Deployment (free)
- **Frontend:** Vercel
- **Backend:** Render


---

## 🚀 Running locally

### 1. Backend (Flask)

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Backend runs on:
http://localhost:5001


Test: http://localhost:5001/api/dashboard
