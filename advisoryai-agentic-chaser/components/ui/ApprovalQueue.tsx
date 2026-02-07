"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, ArrowRight, User, Check, X, AlertCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function ApprovalQueue({
    approvals,
    onApprove,
    onReject,
}: {
    approvals: any[];
    onApprove: (id: string) => Promise<void>;
    onReject?: (id: string) => Promise<void>;
}) {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // Select the first item automatically if nothing selected
    useEffect(() => {
        if (!selectedId && approvals?.length) {
            setSelectedId(approvals[0].action_id);
        }
        // If selected ID no longer exists (e.g. approved), reset to first
        else if (selectedId && !approvals.find(a => a.action_id === selectedId) && approvals.length > 0) {
            setSelectedId(approvals[0].action_id);
        }
    }, [approvals, selectedId]);

    const selected = useMemo(
        () => approvals.find((a) => a.action_id === selectedId),
        [approvals, selectedId]
    );

    if (!approvals || approvals.length === 0) {
        return (
            <Card className="h-full flex items-center justify-center p-12">
                <div className="text-center">
                    <Check className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900">All caught up</h3>
                    <p className="text-slate-500 mt-1">No pending approvals remaining.</p>
                </div>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-12 gap-6 h-full">
            {/* Left Pane: List */}
            <div className="col-span-4 flex flex-col h-full bg-white rounded-xl border shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-slate-50">
                    <h2 className="font-semibold text-slate-900">Pending Actions</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {approvals.map((a) => {
                        const isSelected = a.action_id === selectedId;
                        return (
                            <button
                                key={a.action_id}
                                onClick={() => setSelectedId(a.action_id)}
                                className={`w-full text-left rounded-lg p-3 transition-all border ${isSelected
                                    ? "bg-blue-50 border-blue-200 ring-1 ring-blue-200"
                                    : "bg-white border-transparent hover:bg-slate-50 hover:border-slate-200"
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <div className="font-semibold text-slate-900 truncate pr-2">
                                        {a.payload?.subject ?? "(No subject)"}
                                    </div>
                                    {a.priority === "high" && (
                                        <div className="h-2 w-2 rounded-full bg-rose-500 flex-shrink-0 mt-1.5" />
                                    )}
                                </div>
                                <div className="flex items-center text-xs text-slate-500 mb-2">
                                    <User className="h-3 w-3 mr-1" />
                                    <span className="truncate">{a.payload?.to || "Unknown Recipient"}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="secondary" className="text-[10px] h-5 px-1.5 font-normal">
                                        {a.type || "Email"}
                                    </Badge>
                                    <span className="text-xs text-slate-400">
                                        {/* Mock relative time */}
                                        2h ago
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Right Pane: Preview */}
            <div className="col-span-8 h-full">
                {selected ? (
                    <Card className="h-full flex flex-col border-slate-200 shadow-sm">
                        <CardHeader className="border-b bg-slate-50/50 pb-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <Badge variant="outline" className="mb-2 bg-white">{selected.type || "Draft Email"}</Badge>
                                    <CardTitle className="text-xl">{selected.payload?.subject}</CardTitle>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="text-right mr-2">
                                        <div className="text-xs text-slate-500">Tone</div>
                                        <div className="text-sm font-medium text-slate-900 capitalize">{selected.tone || "Professional"}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-2 p-2 bg-white rounded-md border px-3">
                                    <span className="text-slate-500">To:</span>
                                    <span className="font-medium text-slate-900">{selected.payload?.to}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-blue-500" />
                                    <span className="text-blue-600 text-xs font-medium">AI Generated Draft</span>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="flex-1 overflow-y-auto p-6 bg-white">
                            <div className="prose prose-slate max-w-none prose-sm sm:prose-base font-serif">
                                <div className="whitespace-pre-wrap">{selected.payload?.body}</div>
                            </div>
                        </CardContent>

                        <CardFooter className="border-t bg-slate-50/50 p-4 flex justify-between items-center">
                            <Button variant="ghost" className="text-slate-500 hover:text-rose-600 hover:bg-rose-50" onClick={() => onReject?.(selected.action_id)}>
                                <X className="mr-2 h-4 w-4" />
                                Reject & Discard
                            </Button>
                            <div className="flex gap-3">
                                <Button variant="outline" className="bg-white">
                                    Edit Content
                                </Button>
                                <Button
                                    onClick={async () => {
                                        if (!selected.action_id) return;
                                        await onApprove(selected.action_id);
                                    }}
                                    className="px-6 shadow-sm"
                                >
                                    <Check className="mr-2 h-4 w-4" />
                                    Approve & Send
                                </Button>
                            </div>
                        </CardFooter>
                    </Card>
                ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                        Select an item to view details
                    </div>
                )}
            </div>
        </div>
    );
}
