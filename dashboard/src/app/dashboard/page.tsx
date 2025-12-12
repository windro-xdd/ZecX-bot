"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    Bot,
    LogOut,
    Server,
    Users,
    Settings,
    ExternalLink,
    Plus,
    Search,
    ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MagicCard } from "@/components/MagicCard";

interface Guild {
    id: string;
    name: string;
    icon: string | null;
    owner: boolean;
    permissions: string;
    hasBot: boolean;
}

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [guilds, setGuilds] = useState<Guild[]>([]);
    const [guildsLoading, setGuildsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/");
        }
    }, [status, router]);

    useEffect(() => {
        async function fetchGuilds() {
            if (status !== "authenticated" || !session?.accessToken) return;

            setGuildsLoading(true);
            setError(null);

            try {
                const res = await fetch("https://discord.com/api/users/@me/guilds", {
                    headers: {
                        Authorization: `Bearer ${session.accessToken}`,
                    },
                });

                if (res.ok) {
                    const data = await res.json();
                    const manageableGuilds = data.filter(
                        (guild: any) => (parseInt(guild.permissions) & 0x20) === 0x20
                    );
                    setGuilds(manageableGuilds);
                } else {
                    setError(`Failed to fetch guilds: ${res.status}`);
                }
            } catch (err) {
                console.error("Failed to fetch guilds:", err);
                setError("Failed to fetch guilds");
            } finally {
                setGuildsLoading(false);
            }
        }

        fetchGuilds();
    }, [session, status]);

    const filteredGuilds = guilds.filter((guild) =>
        guild.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                        <div className="absolute inset-0 rounded-full border-4 border-indigo-600/30"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 animate-spin"></div>
                    </div>
                    <p className="text-zinc-400">Loading your servers...</p>
                </div>
            </div>
        );
    }

    if (!session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <p className="text-zinc-400">Redirecting to login...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black selection:bg-indigo-500/30">
            {/* Header */}
            <header className="border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/20">
                                <Bot className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-white via-indigo-200 to-white bg-clip-text text-transparent">
                                Zecurx
                            </span>
                        </div>

                        <div className="flex items-center gap-4">
                            {session?.user?.image && (
                                <Image
                                    src={session.user.image}
                                    alt={session.user.name || "User"}
                                    width={36}
                                    height={36}
                                    className="rounded-lg ring-2 ring-white/10"
                                />
                            )}
                            <span className="text-sm text-zinc-300 hidden sm:block">
                                {session?.user?.name}
                            </span>
                            <button
                                onClick={() => signOut({ callbackUrl: "/" })}
                                className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
                {/* Ambient Background */}
                <div className="fixed top-20 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl -z-10 mix-blend-screen pointer-events-none" />
                <div className="fixed bottom-20 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl -z-10 mix-blend-screen pointer-events-none" />

                {/* Page Header */}
                <div className="text-center mb-12 space-y-4">
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                        <span className="bg-gradient-to-r from-white via-indigo-200 to-white bg-clip-text text-transparent text-shadow-sm">
                            Select a Server
                        </span>
                    </h1>
                    <p className="text-lg text-zinc-400 max-w-2xl mx-auto font-light">
                        Choose a server to configure your bot. You can only manage servers
                        where you have administrator permissions.
                    </p>
                </div>

                {/* Search & Add */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8 glass p-4 rounded-xl border-white/5">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                        <input
                            type="text"
                            placeholder="Search servers..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all"
                        />
                    </div>
                    <a
                        href={`https://discord.com/api/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID}&permissions=8&scope=bot%20applications.commands`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Button variant="primary" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20">
                            <Plus className="w-5 h-5 mr-2" />
                            Add to Server
                        </Button>
                    </a>
                </div>

                {/* Loading State */}
                {guildsLoading && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div
                                key={i}
                                className="h-24 rounded-2xl bg-white/5 border border-white/5 animate-pulse"
                            />
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {!guildsLoading && filteredGuilds.length === 0 && (
                    <div className="text-center py-20 bg-white/5 rounded-2xl border border-dashed border-white/10">
                        <div className="inline-flex p-6 rounded-2xl bg-white/5 border border-white/5 mb-6">
                            <Server className="w-16 h-16 text-zinc-600" />
                        </div>
                        <h2 className="text-2xl font-semibold mb-3 text-white">No Servers Found</h2>
                        <p className="text-zinc-400 mb-8 max-w-md mx-auto">
                            {searchQuery
                                ? "No servers match your search. Try a different query."
                                : "You don't have admin access to any servers. Add the bot to get started."}
                        </p>
                        <a
                            href={`https://discord.com/api/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID}&permissions=8&scope=bot%20applications.commands`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Button variant="primary" size="lg" className="bg-white/10 hover:bg-white/20 text-white">
                                <ExternalLink className="w-5 h-5 mr-2" />
                                Invite Bot to Server
                            </Button>
                        </a>
                    </div>
                )}

                {/* Server Grid */}
                {!guildsLoading && filteredGuilds.length > 0 && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredGuilds.map((guild) => (
                            <Link key={guild.id} href={`/server/${guild.id}`}>
                                <MagicCard
                                    className="group h-full p-5 hover:-translate-y-1 transition-transform duration-300"
                                    gradientColor="rgba(99, 102, 241, 0.1)"
                                >
                                    <div className="flex items-center gap-4">
                                        {guild.icon ? (
                                            <Image
                                                src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png`}
                                                alt={guild.name}
                                                width={56}
                                                height={56}
                                                className="rounded-xl ring-2 ring-white/10 group-hover:ring-indigo-500/50 transition-all shadow-lg"
                                            />
                                        ) : (
                                            <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center ring-2 ring-white/10 group-hover:ring-indigo-500/50 transition-all shadow-lg">
                                                <span className="text-xl font-bold text-white">
                                                    {guild.name.charAt(0).toUpperCase()}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-lg truncate text-white group-hover:text-indigo-200 transition-colors">
                                                {guild.name}
                                            </h3>
                                            <div className="flex items-center gap-2 text-sm text-zinc-500 group-hover:text-zinc-400 transition-colors mt-1">
                                                <Settings className="w-4 h-4" />
                                                <span>Click to manage</span>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-zinc-600 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                                    </div>
                                </MagicCard>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
