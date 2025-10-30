import { type Header, flexRender, type Cell } from '@tanstack/react-table';
import { type PropsWithChildren } from 'react';

export const Table = ({ children }: PropsWithChildren) => (
    <table className="min-w-full">{children}</table>
);

export const TableHead = ({ children }: PropsWithChildren) => (
    <thead className="bg-gray-800 text-white">{children}</thead>
);

type TableRowProps = PropsWithChildren<React.ComponentPropsWithoutRef<'tr'>>;

export const TableRow = ({ children, className, ...rest }: TableRowProps) => (
    <tr
        className={`even:bg-gray-100 ${className}`}
        {...rest}
    >
        {children}
    </tr>
);

export const TableHeaderCell = <T,>({
                                        header
                                    }: {
    header: Header<T, unknown>;
}) => {
    const alignmentClass = (header.column.columnDef.meta as { headerClass?: string })?.headerClass || 'text-left';

    return (
        <th
            scope="col"
            className={`px-6 py-3 text-xs font-semibold uppercase tracking-wider ${alignmentClass}`}
        >
            {flexRender(header.column.columnDef.header, header.getContext())}
        </th>
    );
};

export const TableBody = ({ children }: PropsWithChildren) => (
    <tbody>{children}</tbody>
);

export const TableDataCell = <T,>({ cell }: { cell: Cell<T, unknown> }) => (
    <td
        style={{
            width: cell.column.getSize()
        }}
    >
        {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </td>
);
