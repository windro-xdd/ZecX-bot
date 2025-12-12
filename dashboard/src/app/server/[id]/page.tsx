"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
    Users,
    MessageSquare,
    Mic,
    Shield,
    Zap,
    Coins,
    Ticket,
    Activity,
    Volume2,
    Lock,
    RefreshCw,
    Settings,
} from "lucide-react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { PluginCard } from "@/components/plugin-card";
import { MagicCard } from "@/components/MagicCard";
import { ModerationModule } from "@/components/modules/Moderation";
import { LevelingModule } from "@/components/modules/Leveling";
import { WelcomeModule } from "@/components/modules/Welcome";

export default function ServerDashboard() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status } = useSession();
    const [activeTab, setActiveTab] = useState("overview");

    const serverId = params.id as string;
    const [guild, setGuild] = useState<any>(null);
    const [settings, setSettings] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [plugins, setPlugins] = useState([
        {
            id: "moderation",
            title: "Moderation",
            description: "Protect your server with powerful auto-moderation tools.",
            icon: <Shield className="w-6 h-6" />,
            enabled: false,
            color: "indigo" as const,
        },
        {
            id: "leveling",
            title: "Leveling",
            description: "Reward members with XP and roles for chatting.",
            icon: <Zap className="w-6 h-6" />,
            enabled: false,
            color: "purple" as const,
        },
        {
            id: "welcome",
            title: "Welcome",
            description: "Greet new members with customizable messages.",
            icon: <Users className="w-6 h-6" />,
            enabled: false,
            color: "pink" as const,
        },
        {
            id: "economy",
            title: "Economy",
            description: "Global economy system with games and shops.",
            icon: <Coins className="w-6 h-6" />,
            enabled: false,
            color: "amber" as const,
        },
        {
            id: "tickets",
            title: "Tickets",
            description: "Advanced ticket system for support.",
            icon: <Ticket className="w-6 h-6" />,
            enabled: false,
            color: "blue" as const,
        },
        {
            id: "music",
            title: "Music",
            description: "High quality music playback from multiple sources.",
            icon: <Volume2 className="w-6 h-6" />,
            enabled: false,
            color: "green" as const,
        },
    ]);

    useEffect(() => {
        async function fetchGuild() {
            if (!session?.accessToken) return;

            try {
                const res = await fetch("https://discord.com/api/users/@me/guilds", {
                    headers: { Authorization: `Bearer ${session.accessToken}` },
                });

                if (res.ok) {
                    const guilds = await res.json();
                    const foundGuild = guilds.find((g: any) => g.id === serverId);
                    if (foundGuild) {
                        setGuild(foundGuild);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch guild:", error);
            }
        }

        if (session) {
            fetchGuild();
        }
    }, [session, serverId]);

    useEffect(() => {
        async function fetchSettings() {
            try {
                const res = await fetch(`/api/guilds/${serverId}`);
                if (res.ok) {
                    const data = await res.json();
                    setSettings(data.settings);

                    if (data.stats) {
                        setGuild((prev: any) => ({ ...prev, stats: data.stats }));
                    }

                    // Update plugin states based on fetched settings
                    setPlugins(prevPlugins => prevPlugins.map(plugin => {
                        let isEnabled = false;
                        if (data.settings) {
                            switch (plugin.id) {
                                case 'moderation': isEnabled = data.settings.moderation?.enabled; break;
                                case 'leveling': isEnabled = data.settings.leveling?.enabled; break;
                                case 'welcome': isEnabled = data.settings.welcome?.enabled; break;
                                case 'economy': isEnabled = data.settings.economy?.enabled; break;
                                case 'tickets': isEnabled = data.settings.tickets?.enabled; break;
                                case 'music': isEnabled = data.settings.music?.enabled; break;
                                default: isEnabled = false;
                            }
                        }
                        return { ...plugin, enabled: isEnabled };
                    }));
                }
            } catch (error) {
                console.error("Failed to fetch settings:", error);
            } finally {
                setLoading(false);
            }
        }

        if (serverId) {
            fetchSettings();
        }
    }, [serverId]);

    const togglePlugin = async (id: string, enabled: boolean) => {
        // Optimistic update
        setPlugins(prev => prev.map(p => p.id === id ? { ...p, enabled } : p));

        try {
            const updates: any = { settings: {} };

            // Map plugin ID to settings key
            if (id === 'moderation') updates.settings.moderation = { enabled };
            if (id === 'leveling') updates.settings.leveling = { enabled };
            if (id === 'welcome') updates.settings.welcome = { enabled };
            if (id === 'economy') updates.settings.economy = { enabled };
            if (id === 'tickets') updates.settings.tickets = { enabled };
            if (id === 'music') updates.settings.music = { enabled };

            const res = await fetch(`/api/guilds/${serverId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updates),
            });

            if (!res.ok) {
                throw new Error("Failed to update settings");
            }
        } catch (error) {
            console.error("Failed to toggle plugin:", error);
            // Revert on error
            setPlugins(prev => prev.map(p => p.id === id ? { ...p, enabled: !enabled } : p));
        }
    };

    const saveSettings = async (newSettings: any) => {
        try {
            const res = await fetch(`/api/guilds/${serverId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ settings: newSettings }),
            });
            if (res.ok) {
                setSettings(newSettings);
            }
        } catch (error) {
            console.error("Failed to save settings:", error);
        }
    };

    const stats = [
        { label: "Total Members", value: guild?.stats?.memberCount?.toLocaleString() || "0", change: "+0%", icon: Users, color: "indigo" },
        { label: "Messages (24h)", value: guild?.stats?.messageCount?.toLocaleString() || "0", change: "+0%", icon: MessageSquare, color: "purple" },
        { label: "Active Voice", value: guild?.stats?.activeVoice?.toLocaleString() || "0", change: "+0%", icon: Mic, color: "pink" },
        { label: "Channels", value: guild?.stats?.channelCount?.toLocaleString() || "0", change: "+0%", icon: Activity, color: "green" },
    ];

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                        <div className="absolute inset-0 rounded-full border-4 border-indigo-600/30"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 animate-spin"></div>
                    </div>
                    <p className="text-zinc-400">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (!session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <p className="text-zinc-400">Please login to continue</p>
            </div>
        );
    }

    return (
        <div className="flex bg-black min-h-screen selection:bg-indigo-500/30">
            <Sidebar
                guild={guild}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                className="hidden md:flex z-50"
            />

            <div className="flex-1 md:ml-64 flex flex-col relative overflow-hidden">
                {/* Ambient Background */}
                <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-indigo-600/5 blur-[120px] pointer-events-none" />

                <Header user={session?.user} />

                <main className="flex-1 p-6 md:p-8 overflow-y-auto z-10">
                    <div className="max-w-7xl mx-auto space-y-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
                                    {guild?.name || "Server Dashboard"}
                                </h1>
                                <p className="text-zinc-400">
                                    {activeTab === 'overview'
                                        ? "Welcome back! Here's what's happening in your server today."
                                        : `Manage your ${activeTab} settings.`}
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="flex h-2 w-2 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]" />
                                <span className="text-sm font-medium text-zinc-300">Bot is Online</span>
                            </div>
                        </div>

                        {activeTab === 'overview' && (
                            <>
                                {/* Stats Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {stats.map((stat, i) => (
                                        <MagicCard
                                            key={i}
                                            gradientColor="rgba(255, 255, 255, 0.05)"
                                            className="p-5"
                                        >
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="p-2.5 bg-white/5 rounded-lg border border-white/5">
                                                    <stat.icon className="w-5 h-5 text-zinc-300" />
                                                </div>
                                                <span className={cn(
                                                    "text-xs font-bold px-2 py-1 rounded-full border",
                                                    stat.change.startsWith("+")
                                                        ? "bg-green-500/10 text-green-400 border-green-500/20"
                                                        : "bg-red-500/10 text-red-400 border-red-500/20"
                                                )}>
                                                    {stat.change}
                                                </span>
                                            </div>
                                            <div className="space-y-1">
                                                <h3 className="text-2xl font-bold text-white tracking-tight">{stat.value}</h3>
                                                <p className="text-sm text-zinc-500 font-medium">{stat.label}</p>
                                            </div>
                                        </MagicCard>
                                    ))}
                                </div>

                                {/* Recent Activity Chart Area (Placeholder for now) */}
                                <div className="grid lg:grid-cols-3 gap-6">
                                    <MagicCard className="lg:col-span-2 p-6 min-h-[300px] flex flex-col" gradientColor="rgba(99, 102, 241, 0.1)">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-bold text-white">Activity Logs</h3>
                                            <select className="bg-black/20 border border-white/10 text-xs text-zinc-400 rounded-lg px-3 py-1.5 focus:outline-none">
                                                <option>Last 7 days</option>
                                                <option>Last 30 days</option>
                                            </select>
                                        </div>
                                        <div className="flex-1 flex items-end justify-between gap-2 px-2">
                                            {[40, 65, 45, 80, 55, 70, 90, 60, 75, 50, 85, 95].map((h, i) => (
                                                <div key={i} className="w-full bg-indigo-500/10 rounded-t-sm relative group overflow-hidden" style={{ height: `${h}%` }}>
                                                    <div className="absolute inset-x-0 bottom-0 bg-indigo-500/40 h-0 group-hover:h-full transition-all duration-500 ease-out" />
                                                    <div className="absolute top-0 inset-x-0 h-1 bg-indigo-500/50" />
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex justify-between mt-4 text-xs text-zinc-600 font-mono uppercase">
                                            <span>Mon</span>
                                            <span>Tue</span>
                                            <span>Wed</span>
                                            <span>Thu</span>
                                            <span>Fri</span>
                                            <span>Sat</span>
                                            <span>Sun</span>
                                        </div>
                                    </MagicCard>

                                    <MagicCard className="p-6 flex flex-col" gradientColor="rgba(168, 85, 247, 0.1)">
                                        <h3 className="text-lg font-bold text-white mb-6">Quick Actions</h3>
                                        <div className="space-y-3 flex-1">
                                            <button className="w-full p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all flex items-center gap-3 group">
                                                <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 group-hover:bg-indigo-500/20 group-hover:text-indigo-300 transition-colors">
                                                    <Volume2 className="w-4 h-4" />
                                                </div>
                                                <span className="text-sm font-medium text-zinc-300 group-hover:text-white">Announce Maintenance</span>
                                            </button>
                                            <button className="w-full p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all flex items-center gap-3 group">
                                                <div className="p-2 bg-red-500/10 rounded-lg text-red-400 group-hover:bg-red-500/20 group-hover:text-red-300 transition-colors">
                                                    <Lock className="w-4 h-4" />
                                                </div>
                                                <span className="text-sm font-medium text-zinc-300 group-hover:text-white">Lockdown Server</span>
                                            </button>
                                            <button className="w-full p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all flex items-center gap-3 group">
                                                <div className="p-2 bg-green-500/10 rounded-lg text-green-400 group-hover:bg-green-500/20 group-hover:text-green-300 transition-colors">
                                                    <RefreshCw className="w-4 h-4" />
                                                </div>
                                                <span className="text-sm font-medium text-zinc-300 group-hover:text-white">Sync Commands</span>
                                            </button>
                                        </div>
                                    </MagicCard>
                                </div>

                                {/* Plugins Grid */}
                                <div>
                                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                        <Zap className="w-5 h-5 text-yellow-400" />
                                        Active Plugins
                                    </h2>
                                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {plugins.map((plugin) => (
                                            <PluginCard
                                                key={plugin.id}
                                                {...plugin}
                                                enabled={plugin.enabled}
                                                onToggle={(enabled) => togglePlugin(plugin.id, enabled)}
                                                onConfigure={() => setActiveTab(plugin.id)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'moderation' && (
                            <ModerationModule settings={settings} onSave={saveSettings} />
                        )}
                        {activeTab === 'leveling' && (
                            <LevelingModule settings={settings} onSave={saveSettings} />
                        )}
                        {activeTab === 'welcome' && (
                            <WelcomeModule settings={settings} onSave={saveSettings} />
                        )}

                        {activeTab !== 'overview' && activeTab !== 'moderation' && (
                            <div className="min-h-[400px] flex flex-col items-center justify-center p-8 text-center border border-white/5 rounded-2xl bg-white/5">
                                <div className="p-4 bg-indigo-500/10 rounded-full mb-4">
                                    <Settings className="w-12 h-12 text-indigo-400" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-2">
                                    {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Settings
                                </h3>
                                <p className="text-zinc-400 max-w-md mb-6">
                                    Configuration options for {activeTab} will appear here. This module is under development.
                                </p>
                                <button
                                    onClick={() => setActiveTab('overview')}
                                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                                >
                                    Return to Overview
                                </button>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
