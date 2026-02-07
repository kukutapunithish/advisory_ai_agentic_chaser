import React from "react";
import { Mail, Upload, FileText, Bot } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// 1) Backend interaction shape (Flask)
type BackendInteraction = {
    interaction_id: string;
    case_id: string;
    direction?: "inbound" | "outbound";
    channel?: string;
    subject?: string;
    body?: string;
    created_at?: string;
    status?: string;
    linked_request_ids?: string[];
    from?: string;
    to?: string;
};

// 2) Existing UI interaction shape (your component’s original expectations)
type UiInteractionItem = {
    id: string;
    type: string;
    timestamp: string;
    details: string;
    actor?: "client" | "provider" | "system" | "adviser";
    [key: string]: any;
};

type InteractionItem = BackendInteraction | UiInteractionItem;

interface CaseTimelineProps {
    interactions: InteractionItem[];
}

function safeDate(ts?: string) {
    if (!ts) return null;
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return null;
    return d;
}

function normalizeInteraction(i: InteractionItem) {
    // If it already looks like the UI shape
    const maybeUi = i as UiInteractionItem;
    if (maybeUi.timestamp || maybeUi.type || maybeUi.details) {
        const d = safeDate(maybeUi.timestamp);
        return {
            id: maybeUi.id || `ui_${Math.random().toString(16).slice(2)}`,
            actor: maybeUi.actor ?? "system",
            type: maybeUi.type ?? "Update",
            details: maybeUi.details ?? "",
            timestamp: maybeUi.timestamp ?? "",
            date: d,
            channel: (maybeUi as any).channel ?? "",
            direction: (maybeUi as any).direction ?? "",
        };
    }

    // Otherwise treat as backend shape
    const b = i as BackendInteraction;
    const d = safeDate(b.created_at);

    // Decide actor: outbound is from system/adviser → we label it ChaserAI by default
    const actor: "client" | "provider" | "system" | "adviser" =
        b.direction === "inbound" ? "client" : "system";

    // Decide type label
    const type =
        b.channel === "email"
            ? b.direction === "inbound"
                ? "Email received"
                : "Email sent"
            : b.channel
                ? `${b.channel} event`
                : "System update";

    // Decide details (prefer subject + body)
    const detailsParts = [];
    if (b.subject) detailsParts.push(b.subject);
    if (b.body) detailsParts.push(b.body);
    const details = detailsParts.join("\n\n");

    return {
        id: b.interaction_id,
        actor,
        type,
        details,
        timestamp: b.created_at ?? "",
        date: d,
        channel: b.channel ?? "",
        direction: b.direction ?? "",
    };
}

export default function CaseTimeline({ interactions }: CaseTimelineProps) {
    if (!interactions || interactions.length === 0) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <p className="text-sm text-slate-500 text-center">
                        No interactions recorded.
                    </p>
                </CardContent>
            </Card>
        );
    }

    const normalized = interactions.map(normalizeInteraction);

    // Sort desc by date; unknown dates go last
    const sorted = [...normalized].sort((a, b) => {
        const ta = a.date?.getTime() ?? -Infinity;
        const tb = b.date?.getTime() ?? -Infinity;
        return tb - ta;
    });

    const getIcon = (type: string, actor: string, channel: string) => {
        if (actor === "system" || actor === "adviser" || type.toLowerCase().includes("system")) {
            return <Bot className="h-4 w-4" />;
        }
        if (channel === "email" || type.toLowerCase().includes("email")) {
            return <Mail className="h-4 w-4" />;
        }
        if (type.toLowerCase().includes("upload") || channel === "upload") {
            return <Upload className="h-4 w-4" />;
        }
        return <FileText className="h-4 w-4" />;
    };

    const getActorLabel = (actor: string) => {
        switch (actor) {
            case "client":
                return "Client";
            case "provider":
                return "Provider";
            case "adviser":
                return "Adviser";
            case "system":
                return "ChaserAI";
            default:
                return "System";
        }
    };

    return (
        <Card className="border-0 shadow-none bg-transparent">
            <CardHeader className="px-0 pt-0 pb-4">
                <CardTitle className="text-base font-semibold text-slate-900">
                    Activity Timeline
                </CardTitle>
            </CardHeader>

            <CardContent className="p-0">
                <div className="relative pl-4 border-l-2 border-slate-200 ml-4 space-y-8 py-2">
                    {sorted.map((interaction, index) => {
                        const actor = interaction.actor || "system";
                        const isAI = actor === "system";

                        return (
                            <div key={interaction.id || index} className="relative">
                                {/* Dot */}
                                <div
                                    className={`absolute -left-[25px] top-1 h-4 w-4 rounded-full border-2 border-white ring-1 ring-slate-200 flex items-center justify-center ${isAI
                                            ? "bg-primary text-white ring-primary"
                                            : "bg-slate-100 text-slate-500"
                                        }`}
                                >
                                    {isAI ? (
                                        <div className="h-1.5 w-1.5 rounded-full bg-white" />
                                    ) : (
                                        <div className="h-3.5 w-3.5 flex items-center justify-center">
                                            {getIcon(interaction.type, actor, interaction.channel)}
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <span className="font-medium text-slate-700">
                                            {getActorLabel(actor)}
                                        </span>
                                        <span>•</span>
                                        <span>
                                            {interaction.date
                                                ? interaction.date.toLocaleString(undefined, {
                                                    month: "short",
                                                    day: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })
                                                : "Unknown Time"}
                                        </span>
                                    </div>

                                    <div className="bg-white p-3 rounded-lg border shadow-sm text-sm">
                                        <p className="font-medium text-slate-900">
                                            {interaction.type}
                                        </p>
                                        <p className="text-slate-600 mt-1 whitespace-pre-wrap">
                                            {interaction.details}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
