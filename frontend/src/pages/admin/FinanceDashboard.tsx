import React, { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, RefreshCw, CreditCard } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';

interface Payment { _id: string; userId: any; courseId: any; amount: number; status: string; invoiceNumber: string; createdAt: string; }

const FinanceDashboard: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    Promise.all([
      api.get('/payments', { params: { page, limit: 10 } }),
      api.get('/analytics/dashboard'),
    ]).then(([pRes, aRes]) => {
      setPayments(pRes.data.data);
      setPagination(pRes.data.pagination);
      setStats(aRes.data.data.overview);
    }).finally(() => setLoading(false));
  }, [page]);

  const columns: Column<Payment>[] = [
    { header: 'Invoice', accessor: (r) => r.invoiceNumber || '—' },
    { header: 'Student', accessor: (r) => r.userId ? `${r.userId.firstName} ${r.userId.lastName}` : '—' },
    { header: 'Course', accessor: (r) => r.courseId?.title || '—' },
    { header: 'Amount', accessor: (r) => `₹${r.amount}` },
    { header: 'Status', accessor: (r) => <Badge variant={r.status === 'completed' ? 'success' : r.status === 'failed' ? 'danger' : 'warning'}>{r.status}</Badge> },
    { header: 'Date', accessor: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  if (loading) return <Loader size={48} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Financial Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Revenue, payments, and billing overview</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={`₹${stats?.totalRevenue.toLocaleString()}`} icon={DollarSign} />
        <StatCard label="This Month" value={`₹${stats?.monthlyRevenue.toLocaleString()}`} icon={TrendingUp} />
        <StatCard label="Total Transactions" value={pagination.total} icon={CreditCard} />
        <StatCard label="Completion Rate" value={`${stats?.completionRate}%`} icon={RefreshCw} />
      </div>
      <DataTable columns={columns} data={payments} pagination={pagination} onPageChange={setPage} emptyMessage="No transactions yet." />
    </div>
  );
};
export default FinanceDashboard;
