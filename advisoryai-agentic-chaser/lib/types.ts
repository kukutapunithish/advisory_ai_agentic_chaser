export type Action = {
    action_id: string;
    case_id: string;
    request_ids: string[];
    status: "pending_approval" | "sent";
    payload: { to: string; subject: string; body: string };
    priority: "low" | "medium" | "high";
    tone_tag: string;
};
// lib/types.ts
export type Case = {
    case_id: string;
    client_id: string;
    case_type: string;
    summary?: string;
    status?: string;
    opened_at?: string;
    target_date?: string;
    priority?: string;
};

export type RequestItem = {
    request_id: string;
    case_id: string;
    subject_type: "client" | "provider";
    subject_id: string;
    item_name: string;
    item_type?: string;
    status: string;
    risk_level?: "low" | "medium" | "high";
    attempt_count?: number;
    next_action_due_at?: string;
    deadline_at?: string;
    bucket?: string;
};

export type Interaction = {
    interaction_id: string;
    case_id: string;
    direction: "inbound" | "outbound";
    channel: string;
    subject?: string;
    body?: string;
    created_at: string;
    status?: string;
    linked_request_ids?: string[];
};

export type CaseDetailResponse = {
    case: Case;
    requests: RequestItem[];
    interactions: Interaction[];
    validations?: any[];
    pending_actions?: any[];
};
