"use client";

import { useState } from "react";
import { Users, Save } from "lucide-react";
import { MagicCard } from "@/components/MagicCard";

interface WelcomeProps {
    settings: any;
    onSave: (settings: any) => Promise<void>;
}

export function WelcomeModule({ settings, onSave }: WelcomeProps) {
    const [config, setConfig] = useState(settings?.welcome || {
        enabled: true,
        channel: "",
        message: "Welcome {user} to the server!",
    });
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        await onSave({ ...settings, welcome: config });
        setSaving(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Users className="w-6 h-6 text-pink-400" />
                        Welcome Settings
                    </h2>
                    <p className="text-zinc-400">Customize join messages.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                    <Save className="w-4 h-4" />
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </div>

            <MagicCard className="p-6 space-y-4" gradientColor="rgba(236, 72, 153, 0.1)">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">Welcome Channel ID</label>
                    <input
                        type="text"
                        value={config.channel || ""}
                        onChange={(e) => setConfig({ ...config, channel: e.target.value })}
                        placeholder="e.g. 123456789..."
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-pink-500 transition-colors"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">Welcome Message</label>
                    <textarea
                        value={config.message || ""}
                        onChange={(e) => setConfig({ ...config, message: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white min-h-[100px] focus:outline-none focus:border-pink-500 transition-colors"
                    />
                    <p className="text-xs text-zinc-500">Variables: {'{user}'}, {'{server}'}, {'{memberCount}'}</p>
                </div>
            </MagicCard>
        </div>
    );
}
