"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    ArrowLeft,
    ChevronDown,
    LayoutDashboard,
    Shield,
    Zap,
    Users,
    Music,
    Coins,
    MessageSquare,
    Gamepad2,
    Ticket,
    Settings,
} from "lucide-react";

interface GuildInfo {
    id: string;
    name: string;
    icon: string | null;
}

interface NavItem {
    id: string;
    label: string;
    icon: React.ElementType;
}

interface SidebarProps {
    guild: GuildInfo | null;
    activeTab: string;
    onTabChange: (tab: string) => void;
    className?: string;
}

const navItems: NavItem[] = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "moderation", label: "Moderation", icon: Shield },
    { id: "leveling", label: "Levels & XP", icon: Zap },
    { id: "welcome", label: "Welcome", icon: Users },
    { id: "economy", label: "Economy", icon: Coins },
    { id: "commands", label: "Custom Commands", icon: MessageSquare },
    { id: "music", label: "Music", icon: Music },
    { id: "games", label: "Games", icon: Gamepad2 },
    { id: "tickets", label: "Tickets", icon: Ticket },
];

export function Sidebar({ guild, activeTab, onTabChange, className }: SidebarProps) {
    return (
        <aside
            className={cn(
                "w-64 fixed h-full flex flex-col glass border-r-0 border-r-white/5",
                className
            )}
        >
            {/* Header */}
            <div className="p-6 border-b border-white/5 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-50" />
                <Link
                    href="/dashboard"
                    className="relative z-10 flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-6 group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-medium">Back to servers</span>
                </Link>

                {guild && (
                    <div className="relative z-10 flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-500/30 transition-colors group">
                        {guild.icon ? (
                            <Image
                                src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png`}
                                alt={guild.name}
                                width={40}
                                height={40}
                                className="rounded-lg shadow-lg"
                            />
                        ) : (
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                                <span className="font-bold text-white">
                                    {(guild.name || "?").charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}
                        <div className="flex-1 min-w-0">
                            <h2 className="font-semibold truncate text-sm text-white group-hover:text-indigo-200 transition-colors">{guild.name}</h2>
                            <p className="text-xs text-zinc-500">Server Settings</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                <p className="px-3 py-2 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                    Menu
                </p>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            className={cn(
                                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 relative overflow-hidden group",
                                isActive
                                    ? "text-white shadow-[0_0_20px_-5px_rgba(99,102,241,0.3)]"
                                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                            )}
                        >
                            {isActive && (
                                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 rounded-xl" />
                            )}
                            <Icon
                                className={cn(
                                    "w-5 h-5 relative z-10 transition-colors",
                                    isActive ? "text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" : "text-zinc-500 group-hover:text-zinc-300"
                                )}
                            />
                            <span className="relative z-10 flex-1 text-left">{item.label}</span>
                            {isActive && (
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_5px_currentColor] animate-pulse" />
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-white/5 relative">
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-indigo-900/10 to-transparent pointer-events-none" />
                <p className="text-xs text-zinc-600 text-center relative z-10">
                    Zecurx Dashboard v2.0
                </p>
            </div>
        </aside>
    );
}
