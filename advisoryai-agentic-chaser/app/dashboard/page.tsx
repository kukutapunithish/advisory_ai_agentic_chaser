// app/dashboard/page.tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";
import FeedCard from "@/components/ui/feedcard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Clock, User, Building2, Play, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
    const { data, refetch } = useQuery<any>({
        queryKey: ["dashboard"],
        queryFn: () => apiGet("/api/dashboard"),
    });

    if (!data) return (
        <div className="flex h-[50vh] items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Good morning, James</h1>
                    <p className="mt-1 text-slate-500 text-lg">
                        Here’s what needs your attention today
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-sm text-slate-500 text-right hidden sm:block">
                        <div className="font-medium text-slate-900">Last run: Today, 09:00 AM</div>
                        <div>3 drafts generated</div>
                    </div>
                    <Button
                        onClick={async () => {
                            await apiPost("/api/agent/run");
                            refetch();
                        }}
                        size="lg"
                        className="gap-2 shadow-lg shadow-primary/20 transition-all hover:shadow-primary/40"
                    >
                        <Play className="h-4 w-4 fill-current" />
                        Run Chaser
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="At Risk"
                    value={data.counts.at_risk}
                    icon={AlertCircle}
                    trend="Requires immediate action"
                    variant="risk"
                />
                <StatCard
                    label="Overdue"
                    value={data.counts.overdue}
                    icon={Clock}
                    trend="+2 since yesterday"
                    variant="warning"
                />
                <StatCard
                    label="Waiting on Client"
                    value={data.counts.waiting_client}
                    icon={User}
                    trend="4 emails drafts ready"
                    variant="default"
                />
                <StatCard
                    label="Waiting on Provider"
                    value={data.counts.waiting_provider}
                    icon={Building2}
                    trend="Avg. wait: 12 days"
                    variant="default"
                />
            </div>

            {/* Opportunity Feed */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-slate-900">Opportunity Feed</h2>
                    <Badge variant="outline" className="px-3 py-1">
                        {data.feed.length} items blocking progress
                    </Badge>
                </div>

                <Card className="border-slate-200 shadow-sm overflow-hidden">
                    <div className="divide-y divide-slate-100">
                        {data.feed.length === 0 ? (
                            <div className="p-12 text-center text-slate-500">
                                <CheckCircle2 className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                                <h3 className="text-lg font-medium text-slate-900">All caught up!</h3>
                                <p>No blocking items found. Enjoy your day.</p>
                            </div>
                        ) : (
                            data.feed.map((item: any) => (
                                <FeedCard key={item.request_id} item={item} />
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon: Icon, trend, variant = "default" }: any) {
    const isRisk = variant === "risk";
    const isWarning = variant === "warning";

    return (
        <Card className={`overflow-hidden transition-all hover:shadow-md border-l-4 ${isRisk ? "border-l-rose-500" : isWarning ? "border-l-amber-500" : "border-l-primary"
            }`}>
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500">{label}</p>
                        <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-slate-900">{value}</span>
                        </div>
                    </div>
                    <div className={`rounded-full p-3 ${isRisk ? "bg-rose-50 text-rose-500" :
                        isWarning ? "bg-amber-50 text-amber-500" :
                            "bg-slate-100 text-slate-600"
                        }`}>
                        <Icon className="h-5 w-5" />
                    </div>
                </div>
                {trend && (
                    <div className={`mt-4 text-xs font-medium ${isRisk ? "text-rose-600" : isWarning ? "text-amber-600" : "text-slate-500"
                        }`}>
                        {trend}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
