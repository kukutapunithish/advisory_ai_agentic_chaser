// app/cases/[id]/page.tsx
"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, Play, Upload, CheckCircle2, AlertCircle, FileText, MessageSquare, History } from "lucide-react";
import Link from "next/link";
import RequestItemTable from "@/components/ui/RequestItemTable";
import CaseTimeline from "@/components/ui/CaseTimeline";

export default function CasePage({ params }: { params: Promise<{ id: string }> }) {
    const { id: caseId } = use(params);

    const { data: caseData, refetch } = useQuery<any>({
        queryKey: ["case", caseId],
        queryFn: () => apiGet(`/api/cases/${caseId}`),
        enabled: !!caseId && caseId !== "undefined",
    });

    if (!caseId) return <div>Missing case id</div>;
    if (!caseData) return (
        <div className="flex h-[50vh] items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
    );

    const { case: caseInfo, requests, interactions } = caseData;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div>
                <Link href="/" className="inline-flex items-center text-sm text-slate-500 hover:text-slate-900 mb-4 transition-colors">
                    <ArrowLeft className="mr-1 h-4 w-4" />
                    Back to Dashboard
                </Link>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                {caseInfo.client_name || "Client Name"}
                            </h1>
                            <Badge variant="outline" className="text-slate-500 border-slate-300">
                                {caseInfo.case_type || "Investment Transfer"}
                            </Badge>
                        </div>
                        <p className="mt-1 text-slate-500 max-w-2xl">
                            {caseInfo.summary || "Case summary goes here..."}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" className="gap-2">
                            <Upload className="h-4 w-4" />
                            Upload Document
                        </Button>
                        <Button className="gap-2 shadow-sm">
                            <Play className="h-4 w-4 fill-current" />
                            Run Chaser
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Request Checklist */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl border shadow-sm">
                        <div className="p-6 border-b bg-slate-50/50">
                            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5 text-primary" />
                                Request Checklist
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">
                                Items required to progress this case
                            </p>
                        </div>
                        <div className="p-0">
                            <RequestItemTable requests={requests} />
                        </div>
                    </div>
                </div>

                {/* Right Column - Tabs */}
                <div className="lg:col-span-1">
                    <Tabs defaultValue="timeline" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 mb-4">
                            <TabsTrigger value="timeline">Timeline</TabsTrigger>
                            <TabsTrigger value="notes">Notes</TabsTrigger>
                            <TabsTrigger value="files">Files</TabsTrigger>
                        </TabsList>

                        <TabsContent value="timeline" className="space-y-4">
                            <CaseTimeline interactions={interactions} />
                        </TabsContent>

                        <TabsContent value="notes">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Case Notes</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-sm text-slate-500 italic text-center py-8">
                                        No notes added yet.
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="files">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Documents</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-sm text-slate-500 italic text-center py-8">
                                        No files uploaded.
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
