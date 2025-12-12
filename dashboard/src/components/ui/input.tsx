import * as React from "react";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: React.ReactNode;
    variant?: "default" | "search";
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, label, error, icon, variant = "default", ...props }, ref) => {
        const isSearch = variant === "search";

        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        {label}
                    </label>
                )}
                <div className="relative">
                    {(icon || isSearch) && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            {icon || <Search className="w-4 h-4" />}
                        </div>
                    )}
                    <input
                        type={type}
                        className={cn(
                            "w-full rounded-xl border border-gray-700 bg-gray-800/50 px-4 py-2.5 text-white placeholder:text-gray-500 transition-all duration-200",
                            "focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
                            "disabled:cursor-not-allowed disabled:opacity-50",
                            (icon || isSearch) && "pl-10",
                            error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
                            className
                        )}
                        ref={ref}
                        {...props}
                    />
                </div>
                {error && <p className="mt-1.5 text-sm text-red-400">{error}</p>}
            </div>
        );
    }
);

Input.displayName = "Input";

export { Input };
