"use client";

import { useState } from "react";
import { Zap, Save } from "lucide-react";
import { MagicCard } from "@/components/MagicCard";

interface LevelingProps {
    settings: any;
    onSave: (settings: any) => Promise<void>;
}

export function LevelingModule({ settings, onSave }: LevelingProps) {
    const [config, setConfig] = useState(settings?.leveling || {
        enabled: true,
        xpRate: 1,
        announceChannel: "",
    });
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        await onSave({ ...settings, leveling: config });
        setSaving(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Zap className="w-6 h-6 text-purple-400" />
                        Leveling Settings
                    </h2>
                    <p className="text-zinc-400">Manage XP rates and rewards.</p>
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

            <MagicCard className="p-6 space-y-4" gradientColor="rgba(168, 85, 247, 0.1)">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">XP Rate Multiplier</label>
                    <input
                        type="number"
                        value={config.xpRate}
                        onChange={(e) => setConfig({ ...config, xpRate: parseFloat(e.target.value) })}
                        min="0.1"
                        max="10"
                        step="0.1"
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500 transition-colors"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">Announcement Channel ID</label>
                    <input
                        type="text"
                        value={config.announceChannel || ""}
                        onChange={(e) => setConfig({ ...config, announceChannel: e.target.value })}
                        placeholder="e.g. 123456789..."
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500 transition-colors"
                    />
                </div>
            </MagicCard>
        </div>
    );
}
