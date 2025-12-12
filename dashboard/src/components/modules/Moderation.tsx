"use client";

import { useState } from "react";
import { Shield, Save, AlertTriangle } from "lucide-react";
import { MagicCard } from "@/components/MagicCard";

interface ModerationProps {
    settings: any;
    onSave: (settings: any) => Promise<void>;
}

export function ModerationModule({ settings, onSave }: ModerationProps) {
    const [config, setConfig] = useState(settings?.moderation || {
        enabled: true,
        autoMod: {
            spam: false,
            links: false,
            invites: false,
            profanity: false,
            caps: false,
        },
        logChannel: "",
    });
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        await onSave({ ...settings, moderation: config });
        setSaving(false);
    };

    const toggleAutoMod = (key: string) => {
        setConfig((prev: any) => ({
            ...prev,
            autoMod: {
                ...prev.autoMod,
                [key]: !prev.autoMod[key]
            }
        }));
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Shield className="w-6 h-6 text-indigo-400" />
                        Moderation Settings
                    </h2>
                    <p className="text-zinc-400">Configure auto-moderation and logging.</p>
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

            <div className="grid md:grid-cols-2 gap-6">
                <MagicCard className="p-6 space-y-4" gradientColor="rgba(99, 102, 241, 0.1)">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-yellow-400" />
                        Auto-Moderation
                    </h3>
                    <div className="space-y-3">
                        {Object.entries({
                            spam: "Anti-Spam",
                            links: "Block Links",
                            invites: "Block Invites",
                            profanity: "Profanity Filter",
                            caps: "Anti-Caps",
                        }).map(([key, label]) => (
                            <div key={key} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                                <span className="text-zinc-300">{label}</span>
                                <button
                                    onClick={() => toggleAutoMod(key)}
                                    className={`w-11 h-6 rounded-full transition-colors relative ${(config.autoMod as any)?.[key] ? "bg-indigo-600" : "bg-zinc-700"
                                        }`}
                                >
                                    <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${(config.autoMod as any)?.[key] ? "translate-x-5" : "translate-x-0"
                                        }`} />
                                </button>
                            </div>
                        ))}
                    </div>
                </MagicCard>

                <MagicCard className="p-6 space-y-4" gradientColor="rgba(168, 85, 247, 0.1)">
                    <h3 className="text-lg font-semibold text-white">Logging</h3>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-400">Log Channel ID</label>
                        <input
                            type="text"
                            value={config.logChannel || ""}
                            onChange={(e) => setConfig({ ...config, logChannel: e.target.value })}
                            placeholder="e.g. 123456789..."
                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                        <p className="text-xs text-zinc-500">
                            Copy the Channel ID (Enable Developer Mode in Discord)
                        </p>
                    </div>
                </MagicCard>
            </div>
        </div>
    );
}
