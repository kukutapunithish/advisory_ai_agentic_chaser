// components/ui/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CheckSquare } from "lucide-react";

export default function Sidebar() {
    const pathname = usePathname();

    const NavItem = ({ href, label, icon: Icon }: any) => (
        <Link
            href={href}
            className={`flex items-center gap-3 px-4 py-2 rounded-md text-sm
        ${pathname === href
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
        >
            <Icon size={16} />
            {label}
        </Link>
    );

    return (
        <aside className="w-64 bg-slate-900 text-white flex flex-col">
            <div className="p-6 font-bold text-lg">ChaserAI</div>
            <nav className="flex-1 space-y-1 px-2">
                <NavItem href="/" label="Dashboard" icon={LayoutDashboard} />
                <NavItem href="/approvals" label="Approvals" icon={CheckSquare} />
            </nav>
            <div className="p-4 text-xs text-slate-500">
                James Wilson<br />Financial Adviser
            </div>
        </aside>
    );
}
