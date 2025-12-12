import { cn } from "@/lib/utils";
import { HTMLMotionProps, motion } from "framer-motion";

interface MagicCardProps extends HTMLMotionProps<"div"> {
    gradientColor?: string;
}

export const MagicCard = ({
    className,
    children,
    gradientColor = "#262626",
    ...props
}: MagicCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={cn(
                "glass relative overflow-hidden rounded-xl p-6",
                "before:absolute before:inset-[-1px] before:z-[-1] before:content-['']",
                "before:bg-gradient-to-b before:from-white/10 before:to-transparent before:opacity-0 before:transition-opacity hover:before:opacity-100",
                className
            )}
            {...props}
        >
            <div className="relative z-10">{children}</div>
            <div
                className="pointer-events-none absolute -inset-px z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                    background: `radial-gradient(600px circle at var(--mouse-x, 0) var(--mouse-y, 0), ${gradientColor}, transparent 40%)`,
                }}
            />
        </motion.div>
    );
};
