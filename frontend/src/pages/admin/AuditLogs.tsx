import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';

interface Log { _id: string; userName: string; action: string; module: string; result: string; ip: string; createdAt: string; }

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    api.get('/audit', { params: { page, limit: 20 } }).then(res => {
      setLogs(res.data.data); setPagination(res.data.pagination);
    }).finally(() => setLoading(false));
  }, [page]);

  const columns: Column<Log>[] = [
    { header: 'User', accessor: (r) => r.userName || 'System' },
    { header: 'Action', accessor: (r) => r.action },
    { header: 'Module', accessor: (r) => r.module },
    { header: 'Result', accessor: (r) => <Badge variant={r.result === 'success' ? 'success' : r.result === 'denied' ? 'warning' : 'danger'}>{r.result}</Badge> },
    { header: 'IP Address', accessor: (r) => r.ip },
    { header: 'Timestamp', accessor: (r) => new Date(r.createdAt).toLocaleString() },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Complete activity trail across the platform</p>
      </div>
      <DataTable columns={columns} data={logs} loading={loading} pagination={pagination} onPageChange={setPage} emptyMessage="No audit logs yet." />
    </div>
  );
};
export default AuditLogs;
