import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: "default" | "success" | "warning" | "danger" | "info";
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
    ({ className, variant = "default", children, ...props }, ref) => {
        const variants = {
            default: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
            success: "bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200",
            warning: "bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200",
            danger: "bg-danger-100 text-danger-800 dark:bg-danger-900 dark:text-danger-200",
            info: "bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200",
        };

        return (
            <span
                ref={ref}
                className={cn(
                    "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                    variants[variant],
                    className
                )}
                {...props}
            >
                {children}
            </span>
        );
    }
);

Badge.displayName = "Badge";

export default Badge;
