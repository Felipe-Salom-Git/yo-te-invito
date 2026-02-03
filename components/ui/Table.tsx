import { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface TableProps {
    children: ReactNode;
    className?: string;
}

export function Table({ children, className }: TableProps) {
    return (
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
            <table className={cn("w-full text-sm text-left", className)}>{children}</table>
        </div>
    );
}

export function TableHeader({ children, className }: TableProps) {
    return (
        <thead
            className={cn(
                "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 uppercase text-xs font-semibold",
                className
            )}
        >
            {children}
        </thead>
    );
}

export function TableBody({ children, className }: TableProps) {
    return (
        <tbody className={cn("divide-y divide-gray-200 dark:divide-gray-800", className)}>
            {children}
        </tbody>
    );
}

export function TableRow({ children, className }: TableProps) {
    return (
        <tr
            className={cn(
                "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
                className
            )}
        >
            {children}
        </tr>
    );
}

interface TableHeadProps extends ThHTMLAttributes<HTMLTableHeaderCellElement> {
    children: ReactNode;
}

export function TableHead({ children, className, ...props }: TableHeadProps) {
    return (
        <th className={cn("px-6 py-3", className)} scope="col" {...props}>
            {children}
        </th>
    );
}

interface TableCellProps extends TdHTMLAttributes<HTMLTableDataCellElement> {
    children: ReactNode;
}

export function TableCell({ children, className, ...props }: TableCellProps) {
    return (
        <td className={cn("px-6 py-4 text-gray-900 dark:text-gray-100", className)} {...props}>
            {children}
        </td>
    );
}
