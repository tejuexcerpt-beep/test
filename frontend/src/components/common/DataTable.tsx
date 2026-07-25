import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface Column<T> {
  header: string;
  accessor: (row: T) => React.ReactNode;
  className?: string;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  pagination?: { page: number; pages: number; total: number };
  onPageChange?: (page: number) => void;
  emptyMessage?: string;
}

function DataTable<T extends { _id?: string }>({ columns, data, loading, pagination, onPageChange, emptyMessage = 'No records found.' }: Props<T>) {
  return (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/50 text-left text-xs uppercase text-gray-500 dark:text-gray-400">
              {columns.map((col, i) => (
                <th key={i} className={`px-4 py-3 font-semibold whitespace-nowrap ${col.className || ''}`}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length} className="text-center py-10 text-gray-400">Loading...</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={columns.length} className="text-center py-10 text-gray-400">{emptyMessage}</td></tr>
            ) : data.map((row, idx) => (
              <tr key={row._id || idx} className="table-row">
                {columns.map((col, i) => (
                  <td key={i} className={`px-4 py-3 ${col.className || ''}`}>{col.accessor(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
          <span className="text-xs text-gray-500">Page {pagination.page} of {pagination.pages} ({pagination.total} total)</span>
          <div className="flex gap-1">
            <button disabled={pagination.page <= 1} onClick={() => onPageChange?.(pagination.page - 1)} className="p-1.5 rounded border border-gray-200 dark:border-gray-700 disabled:opacity-40"><ChevronLeft size={16} /></button>
            <button disabled={pagination.page >= pagination.pages} onClick={() => onPageChange?.(pagination.page + 1)} className="p-1.5 rounded border border-gray-200 dark:border-gray-700 disabled:opacity-40"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
