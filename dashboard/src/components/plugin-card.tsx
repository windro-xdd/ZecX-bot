import * as React from "react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Settings, ChevronRight } from "lucide-react";
import { MagicCard } from "@/components/MagicCard";

interface PluginCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    enabled: boolean;
    onToggle: (enabled: boolean) => void;
    onConfigure?: () => void;
    color?: "indigo" | "purple" | "pink" | "green" | "amber" | "blue" | "red";
    className?: string;
}

const colorVariants = {
    indigo: {
        gradient: "rgba(99, 102, 241, 0.15)",
        icon: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
        active: "shadow-[0_0_20px_-5px_rgba(99,102,241,0.3)]",
    },
    purple: {
        gradient: "rgba(168, 85, 247, 0.15)",
        icon: "bg-purple-500/10 text-purple-400 border-purple-500/20",
        active: "shadow-[0_0_20px_-5px_rgba(168,85,247,0.3)]",
    },
    pink: {
        gradient: "rgba(236, 72, 153, 0.15)",
        icon: "bg-pink-500/10 text-pink-400 border-pink-500/20",
        active: "shadow-[0_0_20px_-5px_rgba(236,72,153,0.3)]",
    },
    green: {
        gradient: "rgba(34, 197, 94, 0.15)",
        icon: "bg-green-500/10 text-green-400 border-green-500/20",
        active: "shadow-[0_0_20px_-5px_rgba(34,197,94,0.3)]",
    },
    amber: {
        gradient: "rgba(245, 158, 11, 0.15)",
        icon: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        active: "shadow-[0_0_20px_-5px_rgba(245,158,11,0.3)]",
    },
    blue: {
        gradient: "rgba(59, 130, 246, 0.15)",
        icon: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        active: "shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)]",
    },
    red: {
        gradient: "rgba(239, 68, 68, 0.15)",
        icon: "bg-red-500/10 text-red-400 border-red-500/20",
        active: "shadow-[0_0_20px_-5px_rgba(239,68,68,0.3)]",
    },
};

export function PluginCard({
    icon,
    title,
    description,
    enabled,
    onToggle,
    onConfigure,
    color = "indigo",
    className,
}: PluginCardProps) {
    const colors = colorVariants[color];

    return (
        <MagicCard
            gradientColor={colors.gradient}
            className={cn(
                "group relative h-full transition-all duration-500",
                enabled ? colors.active : "opacity-80 hover:opacity-100",
                className
            )}
        >
            <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div
                        className={cn(
                            "p-3 rounded-xl transition-all duration-300 border backdrop-blur-md",
                            enabled
                                ? `${colors.icon} shadow-lg`
                                : "bg-white/5 text-zinc-500 border-white/5"
                        )}
                    >
                        {icon}
                    </div>
                    <Switch
                        checked={enabled}
                        onCheckedChange={onToggle}
                        className={cn(
                            "data-[state=checked]:bg-indigo-600 data-[state=unchecked]:bg-zinc-800 border-transparent",
                            "shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                        )}
                    />
                </div>

                {/* Content */}
                <div className="flex-1">
                    <h3 className={cn(
                        "text-lg font-bold mb-2 transition-colors",
                        enabled ? "text-white" : "text-zinc-400"
                    )}>
                        {title}
                    </h3>
                    <p className="text-sm text-zinc-500 mb-6 leading-relaxed">
                        {description}
                    </p>
                </div>

                {/* Configure Button */}
                {enabled && onConfigure && (
                    <button
                        onClick={onConfigure}
                        className="w-full mt-auto flex items-center justify-between px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-sm font-medium text-indigo-300 transition-all group/btn border border-white/5 hover:border-indigo-500/30"
                    >
                        <span className="flex items-center gap-2">
                            <Settings className="w-4 h-4" />
                            Configure
                        </span>
                        <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all" />
                    </button>
                )}
            </div>

            {/* Disabled Overlay */}
            {!enabled && (
                <div className="absolute inset-0 z-10 bg-black/20 backdrop-grayscale-[0.5] rounded-xl pointer-events-none transition-all duration-500 group-hover:backdrop-grayscale-0" />
            )}
        </MagicCard>
    );
}
