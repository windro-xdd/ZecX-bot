"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Bot, LogOut, Bell, ChevronDown, Menu } from "lucide-react";

interface User {
    name?: string | null;
    email?: string | null;
    image?: string | null;
}

interface HeaderProps {
    user?: User;
    className?: string;
}

export function Header({ user, className }: HeaderProps) {
    const [isProfileOpen, setIsProfileOpen] = React.useState(false);

    return (
        <header
            className={cn(
                "h-16 border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0 z-50",
                className
            )}
        >
            <div className="h-full px-6 flex items-center justify-between">
                {/* Left Section - Logo */}
                <div className="flex items-center gap-4">
                    <button className="lg:hidden p-2 hover:bg-white/5 rounded-lg transition-colors">
                        <Menu className="w-5 h-5 text-zinc-400" />
                    </button>
                    <Link href="/dashboard" className="flex items-center gap-3 group">
                        <div className="p-2 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.5)] group-hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] transition-all duration-500">
                            <Bot className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-gradient-to-r from-white via-indigo-200 to-white bg-clip-text text-transparent hidden sm:block">
                            Zecurx
                        </span>
                    </Link>
                </div>

                {/* Right Section - User */}
                <div className="flex items-center gap-4">
                    {/* Notifications */}
                    <button className="p-2.5 hover:bg-white/5 rounded-xl transition-colors relative group">
                        <Bell className="w-5 h-5 text-zinc-400 group-hover:text-white transition-colors" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_5px_rgba(239,68,68,0.5)]" />
                    </button>

                    {/* User Profile */}
                    <div className="relative">
                        <button
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                            className="flex items-center gap-3 p-1.5 pr-4 rounded-xl border border-transparent hover:border-white/10 hover:bg-white/5 transition-all duration-300 group"
                        >
                            {user?.image ? (
                                <Image
                                    src={user.image}
                                    alt={user.name || "User"}
                                    width={32}
                                    height={32}
                                    className="rounded-lg shadow-md"
                                />
                            ) : (
                                <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                                    <span className="text-sm font-medium text-white">
                                        {user?.name?.charAt(0).toUpperCase() || "U"}
                                    </span>
                                </div>
                            )}
                            <span className="text-sm font-medium text-zinc-300 group-hover:text-white transition-colors hidden sm:block">
                                {user?.name}
                            </span>
                            <ChevronDown className={cn("w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-all duration-300", isProfileOpen && "rotate-180")} />
                        </button>

                        {/* Dropdown */}
                        {isProfileOpen && (
                            <div className="absolute right-0 top-full mt-3 w-56 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-2xl overflow-hidden glass animation-slide-in-up">
                                <div className="p-4 border-b border-white/5">
                                    <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                                    <p className="text-xs text-zinc-500 truncate mt-0.5">{user?.email}</p>
                                </div>
                                <div className="p-1">
                                    <button
                                        onClick={() => signOut({ callbackUrl: "/" })}
                                        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sign Out
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
