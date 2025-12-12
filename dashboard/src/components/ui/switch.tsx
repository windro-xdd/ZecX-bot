"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps {
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    disabled?: boolean;
    className?: string;
    size?: "sm" | "md" | "lg";
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
    (
        {
            checked = false,
            onCheckedChange,
            disabled = false,
            className,
            size = "md",
        },
        ref
    ) => {
        const sizes = {
            sm: {
                track: "w-8 h-4",
                thumb: "h-3 w-3",
                translate: "translate-x-4",
            },
            md: {
                track: "w-11 h-6",
                thumb: "h-5 w-5",
                translate: "translate-x-5",
            },
            lg: {
                track: "w-14 h-7",
                thumb: "h-6 w-6",
                translate: "translate-x-7",
            },
        };

        const currentSize = sizes[size];

        return (
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                ref={ref}
                disabled={disabled}
                onClick={() => onCheckedChange?.(!checked)}
                className={cn(
                    "relative inline-flex shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:cursor-not-allowed disabled:opacity-50",
                    currentSize.track,
                    checked
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600"
                        : "bg-gray-700",
                    className
                )}
            >
                <span
                    className={cn(
                        "pointer-events-none inline-block transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out",
                        currentSize.thumb,
                        checked ? currentSize.translate : "translate-x-0.5",
                        "mt-0.5 ml-0.5"
                    )}
                />
            </button>
        );
    }
);

Switch.displayName = "Switch";

export { Switch };
