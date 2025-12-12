import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface MagicButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost";
}

export const MagicButton = forwardRef<HTMLButtonElement, MagicButtonProps>(
    ({ className, variant = "primary", children, ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    "relative inline-flex h-10 items-center justify-center overflow-hidden rounded-md px-6 font-medium transition-all duration-300",
                    variant === "primary" &&
                    "bg-zinc-900 text-white shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)] hover:shadow-[0_0_25px_-5px_rgba(99,102,241,0.6)] hover:scale-105 active:scale-95 border border-white/10",
                    variant === "secondary" &&
                    "glass text-white hover:bg-white/10 border border-white/5",
                    className
                )}
                {...props}
            >
                <span className={cn(
                    "absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent",
                    "translate-x-[-100%] group-hover:animate-shine"
                )} />
                <span className="relative z-10 flex items-center gap-2">{children}</span>
            </button>
        );
    }
);

MagicButton.displayName = "MagicButton";
