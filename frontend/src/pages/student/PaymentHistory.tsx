import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';

interface Payment { _id: string; invoiceNumber: string; courseId: any; amount: number; status: string; paidAt: string; }

const PaymentHistory: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get('/payments', { params: { page, limit: 15 } }).then(res => { setPayments(res.data.data); setPagination(res.data.pagination); }).finally(() => setLoading(false));
  }, [page]);

  const columns: Column<Payment>[] = [
    { header: 'Invoice', accessor: (r) => <span className="font-mono text-xs">{r.invoiceNumber}</span> },
    { header: 'Course', accessor: (r) => r.courseId?.title || '—' },
    { header: 'Amount', accessor: (r) => `₹${r.amount}` },
    { header: 'Status', accessor: (r) => <Badge variant={r.status === 'completed' ? 'success' : r.status === 'failed' ? 'danger' : 'warning'}>{r.status}</Badge> },
    { header: 'Date', accessor: (r) => r.paidAt ? new Date(r.paidAt).toLocaleDateString() : '—' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Payment History</h1>
      <DataTable columns={columns} data={payments} loading={loading} pagination={pagination} onPageChange={setPage} emptyMessage="No payments yet."/>
    </div>
  );
};
export default PaymentHistory;
