/**
 * exportCsv.ts
 * Generic CSV export utility used across CRM report pages.
 *
 * Usage:
 *   exportToCsv(
 *     rows,                                         // array of data objects
 *     [{ label: 'Name', accessor: r => r.name }],  // column definitions
 *     'my-report'                                   // filename (no extension)
 *   );
 */

export interface CsvColumn<T = any> {
  /** Column header shown in the CSV */
  label: string;
  /** How to extract the cell value from a row */
  accessor: (row: T) => string | number | boolean | null | undefined;
}

/**
 * Converts an array of objects to a CSV string and triggers a browser download.
 *
 * @param rows      - Array of data rows
 * @param columns   - Column definitions (label + accessor)
 * @param filename  - Download filename without extension (default: 'export')
 */
export function exportToCsv<T = any>(
  rows: T[],
  columns: CsvColumn<T>[],
  filename = 'export'
): void {
  if (!rows || rows.length === 0) {
    console.warn('exportToCsv: no data to export');
    return;
  }

  // Build header row
  const header = columns.map((c) => escapeCell(c.label)).join(',');

  // Build data rows
  const body = rows.map((row) =>
    columns.map((c) => escapeCell(String(c.accessor(row) ?? ''))).join(',')
  );

  const csvContent = [header, ...body].join('\r\n');

  // Create a Blob and trigger download
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Release memory
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * Escapes a CSV cell value:
 * - Wraps in quotes if it contains commas, quotes, or newlines
 * - Doubles any existing double-quotes
 */
function escapeCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
