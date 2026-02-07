import Link from "next/link";
import { AlertTriangle, Clock, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function FeedCard({ item }: { item: any }) {
    const isHighRisk = item.risk_level === "High";
    const isMediumRisk = item.risk_level === "Medium";

    // Status color mapping
    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'overdue': return 'text-amber-600 bg-amber-50';
            case 'urgent': return 'text-rose-600 bg-rose-50';
            default: return 'text-slate-600 bg-slate-100';
        }
    };

    return (
        <Link href={`/cases/${item.case_id}`} className="group block hover:bg-slate-50/80 transition-colors">
            <div className="p-5 flex items-start gap-4">
                {/* Risk Icon Indicator */}
                <div className={`mt-1 flex-shrink-0 rounded-full p-2 ${isHighRisk ? "bg-rose-100 text-rose-600" :
                    isMediumRisk ? "bg-amber-100 text-amber-600" :
                        "bg-blue-50 text-blue-600"
                    }`}>
                    {isHighRisk ? <AlertTriangle className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{item.bucket}</span>
                            {isHighRisk && (
                                <Badge variant="risk" className="h-5 px-1.5 text-[10px]">High Risk</Badge>
                            )}
                        </div>
                        <span className="text-xs text-slate-400 font-mono">
                            Due {new Date().toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })}
                        </span>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900 group-hover:text-primary transition-colors">
                        {item.item_name}
                    </h3>

                    <div className="mt-2 flex items-center gap-4 text-sm text-slate-500">
                        <div className="flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5" />
                            <span>Client: <span className="font-medium text-slate-700">James Wilson</span></span> {/* Mock client name as it's missing in feed item */}
                        </div>
                        <div className="hidden sm:flex items-center gap-1.5">
                            <div className="h-1 w-1 rounded-full bg-slate-300"></div>
                            <span>Case #{item.case_id.split('_')[1]}</span>
                        </div>
                    </div>
                </div>

                <div className="flex-shrink-0 self-center">
                    <Badge variant="outline" className="ml-2 font-normal text-slate-500 group-hover:border-primary/50 group-hover:text-primary transition-colors">
                        View Case
                    </Badge>
                </div>
            </div>
        </Link>
    );
}
