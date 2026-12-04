import type { ReactNode } from "react";

export function Table({ children }: { children: ReactNode }) {
  return (
    <table className="w-full text-left text-sm border-collapse">
      {children}
    </table>
  );
}

export function TableHeader({ children }: { children: ReactNode }) {
  return (
    <thead className="bg-ivory border-b border-line text-xs uppercase tracking-wider text-stone">
      {children}
    </thead>
  );
}

export function TableRow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <tr className={`border-b border-line transition-colors hover:bg-stone/5 ${className}`}>
      {children}
    </tr>
  );
}

export function TableCell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <td className={`p-4 align-middle text-stone ${className}`}>
      {children}
    </td>
  );
}