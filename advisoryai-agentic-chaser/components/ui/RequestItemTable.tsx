import React from "react";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, FileText, ChevronRight } from "lucide-react";

interface RequestItem {
    request_id: string;
    item_name: string;
    status: string;
    risk_level: string;
    due_date?: string;
    attempts: number;
    [key: string]: any;
}

interface RequestItemTableProps {
    requests: RequestItem[];
}

export default function RequestItemTable({ requests }: RequestItemTableProps) {
    if (!requests || requests.length === 0) {
        return <div className="p-6 text-center text-slate-500">No requests found.</div>;
    }

    // Group requests (mocking logic if categories aren't in data, assuming they might come in future)
    // For now, simple list but styled as "grouped" visually

    return (
        <div className="divide-y divide-slate-100">
            {requests.map((request) => {
                const isRisk = request.risk_level === "high"; // backend uses lowercase
                const isOverdue = request.status === "overdue"; // backend uses lowercase
                const isComplete = request.status === "complete" || request.status === "validated";

                return (
                    <div key={request.request_id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                        <div className="flex items-center gap-4">
                            <div className={`rounded-full p-2 ${isComplete ? "bg-emerald-100 text-emerald-600" :
                                isRisk ? "bg-rose-100 text-rose-600" :
                                    "bg-slate-100 text-slate-500"
                                }`}>
                                {isComplete ? <CheckCircle2 className="h-5 w-5" /> :
                                    isRisk ? <AlertCircle className="h-5 w-5" /> :
                                        <FileText className="h-5 w-5" />}
                            </div>

                            <div>
                                <div className="font-medium text-slate-900 group-hover:text-primary transition-colors">
                                    {request.item_name}
                                </div>
                                <div className="text-sm text-slate-500 flex items-center gap-2">
                                    <span>Due {request.due_date || "ASAP"}</span>
                                    {request.attempts > 0 && (
                                        <>
                                            <span>•</span>
                                            <span>{request.attempts} attempts</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {isRisk && <Badge variant="risk">High Risk</Badge>}
                            <Badge variant={
                                isOverdue ? "warning" :
                                    isComplete ? "success" :
                                        "secondary"
                            }>
                                {request.status}
                            </Badge>
                            <ChevronRight className="h-4 w-4 text-slate-300" />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
