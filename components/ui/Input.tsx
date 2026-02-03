import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, type = "text", ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {label}
                    </label>
                )}
                <input
                    type={type}
                    ref={ref}
                    className={cn(
                        "w-full px-3 py-2 border rounded-lg shadow-sm transition-colors",
                        "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
                        "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100",
                        "border-gray-300 dark:border-gray-700",
                        "placeholder:text-gray-400 dark:placeholder:text-gray-500",
                        error && "border-danger-500 focus:ring-danger-500",
                        className
                    )}
                    {...props}
                />
                {error && <p className="mt-1 text-sm text-danger-600 dark:text-danger-400">{error}</p>}
            </div>
        );
    }
);

Input.displayName = "Input";

export default Input;
