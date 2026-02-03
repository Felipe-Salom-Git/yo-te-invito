/**
 * Simple Table Component
 */

interface TableProps {
    children: React.ReactNode;
}

export function Table({ children }: TableProps) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse">{children}</table>
        </div>
    );
}

interface TableHeaderProps {
    children: React.ReactNode;
}

export function TableHeader({ children }: TableHeaderProps) {
    return (
        <thead className="bg-gray-100 border-b-2 border-gray-200">
            <tr>{children}</tr>
        </thead>
    );
}

interface TableBodyProps {
    children: React.ReactNode;
}

export function TableBody({ children }: TableBodyProps) {
    return <tbody className="bg-white divide-y divide-gray-200">{children}</tbody>;
}

interface TableRowProps {
    children: React.ReactNode;
}

export function TableRow({ children }: TableRowProps) {
    return <tr className="hover:bg-gray-50 transition">{children}</tr>;
}

interface TableHeadProps {
    children: React.ReactNode;
    className?: string;
}

export function TableHead({ children, className = '' }: TableHeadProps) {
    return (
        <th
            className={`px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider ${className}`}
        >
            {children}
        </th>
    );
}

interface TableCellProps {
    children: React.ReactNode;
    className?: string;
}

export function TableCell({ children, className = '' }: TableCellProps) {
    return <td className={`px-4 py-3 text-sm text-gray-900 ${className}`}>{children}</td>;
}
