// app/approvals/page.tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";
import ApprovalQueue from "@/components/ui/ApprovalQueue";
import { CheckSquare } from "lucide-react";

export default function ApprovalsPage() {
    const { data, refetch } = useQuery<any[]>({
        queryKey: ["approvals"],
        queryFn: () => apiGet("/api/actions"),
    });

    if (!data) return (
        <div className="flex h-[50vh] items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
    );

    return (
        <div className="space-y-6 h-[calc(100vh-theme(spacing.24))] flex flex-col">
            <div className="flex items-center justify-between flex-shrink-0">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
                        <CheckSquare className="h-8 w-8 text-primary" />
                        Approvals Queue
                    </h1>
                    <p className="mt-1 text-slate-500 text-lg">
                        Review and approve AI-generated actions
                    </p>
                </div>
                <div className="text-sm text-slate-500">
                    <span className="font-semibold text-slate-900">{data.length}</span> pending items
                </div>
            </div>

            <div className="flex-1 min-h-0">
                <ApprovalQueue
                    approvals={data}
                    onApprove={async (id: string) => {
                        await apiPost(`/api/actions/${id}/approve`);
                        refetch();
                    }}
                />
            </div>
        </div>
    );
}
