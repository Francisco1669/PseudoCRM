export function Table({ children, className = "" }) {
  return (
    <div className={`overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm ${className}`}>
      <table className="w-full min-w-full divide-y divide-gray-200 text-sm">
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ children }) {
  return (
    <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
      {children}
    </thead>
  );
}

export function TableBody({ children }) {
  return <tbody className="divide-y divide-gray-200 bg-white">{children}</tbody>;
}

export function TableRow({ children, className = "" }) {
  return <tr className={`hover:bg-gray-50 ${className}`}>{children}</tr>;
}

export function TableHead({ children, className = "" }) {
  return <th className={`px-6 py-3 ${className}`}>{children}</th>;
}

export function TableCell({ children, className = "" }) {
  return <td className={`whitespace-nowrap px-6 py-4 text-gray-700 ${className}`}>{children}</td>;
}
