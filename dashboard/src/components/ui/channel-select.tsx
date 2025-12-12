"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { ChevronDown, Hash, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Channel {
    id: string;
    name: string;
    position: number;
    parentId: string | null;
}

interface Category {
    id: string;
    name: string;
    position: number;
}

interface ChannelSelectProps {
    guildId: string;
    value: string | null;
    onChange: (channelId: string | null) => void;
    placeholder?: string;
    className?: string;
}

export function ChannelSelect({
    guildId,
    value,
    onChange,
    placeholder = "Select a channel",
    className,
}: ChannelSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [channels, setChannels] = useState<Channel[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchChannels() {
            if (!guildId) return;

            setLoading(true);
            setError(null);

            try {
                const response = await fetch(`/api/guilds/${guildId}/channels`);
                if (response.ok) {
                    const data = await response.json();
                    setChannels(data.channels || []);
                    setCategories(data.categories || []);
                } else {
                    setError("Failed to load channels");
                }
            } catch (err) {
                setError("Failed to load channels");
            } finally {
                setLoading(false);
            }
        }

        fetchChannels();
    }, [guildId]);

    const selectedChannel = channels.find((c) => c.id === value);

    // Group channels by category
    const groupedChannels = React.useMemo(() => {
        const groups: { [key: string]: Channel[] } = { uncategorized: [] };

        categories.forEach((cat) => {
            groups[cat.id] = [];
        });

        channels.forEach((channel) => {
            if (channel.parentId && groups[channel.parentId]) {
                groups[channel.parentId].push(channel);
            } else {
                groups.uncategorized.push(channel);
            }
        });

        return groups;
    }, [channels, categories]);

    return (
        <div className={cn("relative", className)}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "w-full flex items-center justify-between gap-2 px-4 py-3",
                    "bg-gray-800/50 border border-gray-700 rounded-xl",
                    "text-left text-sm transition-all",
                    "hover:border-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
                    isOpen && "border-indigo-500 ring-2 ring-indigo-500/20"
                )}
            >
                <div className="flex items-center gap-2 min-w-0">
                    {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                    ) : (
                        <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    )}
                    <span className={cn("truncate", !selectedChannel && "text-gray-400")}>
                        {loading
                            ? "Loading channels..."
                            : selectedChannel
                                ? selectedChannel.name
                                : placeholder}
                    </span>
                </div>
                <ChevronDown
                    className={cn(
                        "w-4 h-4 text-gray-400 transition-transform flex-shrink-0",
                        isOpen && "rotate-180"
                    )}
                />
            </button>

            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Dropdown */}
                    <div className="absolute z-50 w-full mt-2 py-2 bg-gray-800 border border-gray-700 rounded-xl shadow-xl max-h-64 overflow-y-auto">
                        {error ? (
                            <div className="px-4 py-2 text-sm text-red-400">{error}</div>
                        ) : channels.length === 0 ? (
                            <div className="px-4 py-2 text-sm text-gray-400">
                                No text channels found
                            </div>
                        ) : (
                            <>
                                {/* None option */}
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange(null);
                                        setIsOpen(false);
                                    }}
                                    className={cn(
                                        "w-full flex items-center gap-2 px-4 py-2 text-sm text-left",
                                        "hover:bg-gray-700/50 transition-colors",
                                        !value && "bg-indigo-600/20 text-indigo-400"
                                    )}
                                >
                                    <span className="text-gray-400">None</span>
                                </button>

                                {/* Uncategorized channels */}
                                {groupedChannels.uncategorized.map((channel) => (
                                    <button
                                        key={channel.id}
                                        type="button"
                                        onClick={() => {
                                            onChange(channel.id);
                                            setIsOpen(false);
                                        }}
                                        className={cn(
                                            "w-full flex items-center gap-2 px-4 py-2 text-sm text-left",
                                            "hover:bg-gray-700/50 transition-colors",
                                            value === channel.id && "bg-indigo-600/20 text-indigo-400"
                                        )}
                                    >
                                        <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                        <span className="truncate">{channel.name}</span>
                                    </button>
                                ))}

                                {/* Categorized channels */}
                                {categories.map((category) => {
                                    const categoryChannels = groupedChannels[category.id] || [];
                                    if (categoryChannels.length === 0) return null;

                                    return (
                                        <div key={category.id}>
                                            <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                {category.name}
                                            </div>
                                            {categoryChannels.map((channel) => (
                                                <button
                                                    key={channel.id}
                                                    type="button"
                                                    onClick={() => {
                                                        onChange(channel.id);
                                                        setIsOpen(false);
                                                    }}
                                                    className={cn(
                                                        "w-full flex items-center gap-2 px-4 pl-6 py-2 text-sm text-left",
                                                        "hover:bg-gray-700/50 transition-colors",
                                                        value === channel.id && "bg-indigo-600/20 text-indigo-400"
                                                    )}
                                                >
                                                    <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                                    <span className="truncate">{channel.name}</span>
                                                </button>
                                            ))}
                                        </div>
                                    );
                                })}
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
