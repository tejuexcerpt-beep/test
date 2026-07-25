import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { DollarSign, CreditCard, Receipt, CalendarDays, Eye, Edit, Trash2, Download } from 'lucide-react';
import api from '../../api/axios';
import StatCard from '../../components/common/StatCard';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import { exportToCsv } from '../../utils/exportCsv';

interface Payment {
  _id: string;
  invoiceNumber: string;
  userId: { firstName: string; lastName: string; email: string };
  courseId: { title: string };
  amount: number;
  status: string;
  paidAt?: string;
  createdAt: string;
  description?: string;
}

const BillingInvoices: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [summary, setSummary] = useState<{ totalRevenue: number; monthlyRevenue: number; totalTransactions: number; completionRate: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editStatus, setEditStatus] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [summaryRes, paymentsRes] = await Promise.all([
          api.get('/payments/summary'),
          api.get('/payments', { params: { page, limit: 10 } }),
        ]);

        console.log('payments/summary response:', summaryRes.data);
        console.log('payments list response:', paymentsRes.data);

        setSummary(summaryRes.data.data);
        setPayments(paymentsRes.data.data);
        setPagination(paymentsRes.data.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err: any) {
        console.error('Failed to load billing data:', err);
        toast.error(err?.response?.data?.message || 'Failed to load billing data');
        setPayments([]);
        setSummary(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page]);

  const columns: Column<Payment>[] = [
    { header: 'Invoice', accessor: (row) => row.invoiceNumber || '—' },
    { header: 'Student', accessor: (row) => `${row.userId?.firstName || '—'} ${row.userId?.lastName || ''}` },
    { header: 'Course', accessor: (row) => row.courseId?.title || '—' },
    { header: 'Amount', accessor: (row) => `₹${row.amount.toFixed(2)}` },
    { header: 'Status', accessor: (row) => <Badge variant={row.status === 'completed' ? 'success' : row.status === 'failed' ? 'danger' : 'warning'}>{row.status}</Badge> },
    { header: 'Date', accessor: (row) => new Date(row.paidAt || row.createdAt).toLocaleDateString() },
    { header: 'Actions', accessor: (row) => (
      <div className="flex gap-2">
        <button onClick={() => { setSelectedPayment(row); setViewOpen(true); }} title="View" className="p-1 rounded border border-gray-200 dark:border-gray-700 hover:bg-gray-50"><Eye size={16} /></button>
        <button onClick={() => { setSelectedPayment(row); setEditAmount(String(row.amount)); setEditStatus(row.status); setEditOpen(true); }} title="Edit" className="p-1 rounded border border-gray-200 dark:border-gray-700 hover:bg-gray-50"><Edit size={16} /></button>
        <button onClick={async () => {
          if (!confirm('Delete this payment? This action cannot be undone.')) return;
          try {
            await api.delete(`/payments/${row._id}`);
            setPayments((prev) => prev.filter((p) => p._id !== row._id));
            toast.success('Payment deleted');
          } catch (err: any) {
            console.error(err);
            toast.error(err?.response?.data?.message || 'Failed to delete payment');
          }
        }} title="Delete" className="p-1 rounded border border-red-200 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
      </div>
    ), className: 'w-36' },
  ];

  if (loading) return <Loader size={48} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Billing & Invoices</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">View all finance data pulled from the admin payments panel.</p>
        </div>
        <button
          onClick={() => exportToCsv(
            payments,
            [
              { label: 'Invoice',  accessor: (r) => r.invoiceNumber || '—' },
              { label: 'Student',  accessor: (r) => `${r.userId?.firstName ?? ''} ${r.userId?.lastName ?? ''}`.trim() },
              { label: 'Email',    accessor: (r) => r.userId?.email ?? '—' },
              { label: 'Course',   accessor: (r) => r.courseId?.title ?? '—' },
              { label: 'Amount',   accessor: (r) => r.amount },
              { label: 'Status',   accessor: (r) => r.status },
              { label: 'Paid At',  accessor: (r) => r.paidAt ? new Date(r.paidAt).toLocaleDateString() : '—' },
              { label: 'Created',  accessor: (r) => new Date(r.createdAt).toLocaleDateString() },
            ],
            `billing-invoices-${new Date().toISOString().slice(0,10)}`
          )}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
        >
          <Download className="w-4 h-4" />Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={`₹${summary?.totalRevenue.toLocaleString() || 0}`} icon={DollarSign} />
        <StatCard label="This Month" value={`₹${summary?.monthlyRevenue.toLocaleString() || 0}`} icon={CalendarDays} />
        <StatCard label="Transactions" value={summary?.totalTransactions.toString() || '0'} icon={CreditCard} />
        <StatCard label="Completion Rate" value={`${summary?.completionRate || 0}%`} icon={Receipt} />
      </div>

      <DataTable columns={columns} data={payments} pagination={pagination} onPageChange={setPage} emptyMessage="No billing records available." />

      <Modal isOpen={viewOpen} onClose={() => { setViewOpen(false); setSelectedPayment(null); }} title="Payment Details" size="md">
        {selectedPayment ? (
          <div className="space-y-2">
            <div><strong>Invoice:</strong> {selectedPayment.invoiceNumber}</div>
            <div><strong>Student:</strong> {selectedPayment.userId?.firstName} {selectedPayment.userId?.lastName} ({selectedPayment.userId?.email})</div>
            <div><strong>Course:</strong> {selectedPayment.courseId?.title}</div>
            <div><strong>Amount:</strong> ₹{selectedPayment.amount.toFixed(2)}</div>
            <div><strong>Status:</strong> <Badge variant={selectedPayment.status === 'completed' ? 'success' : selectedPayment.status === 'failed' ? 'danger' : 'warning'}>{selectedPayment.status}</Badge></div>
            <div><strong>Paid At:</strong> {selectedPayment.paidAt ? new Date(selectedPayment.paidAt).toLocaleString() : '—'}</div>
            <div><strong>Created:</strong> {new Date(selectedPayment.createdAt).toLocaleString()}</div>
            <div><strong>Description:</strong> {selectedPayment.description || '—'}</div>
          </div>
        ) : <div>No payment selected.</div>}
      </Modal>

      <Modal isOpen={editOpen} onClose={() => { setEditOpen(false); setSelectedPayment(null); }} title="Edit Payment" size="md">
        {selectedPayment ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Amount</label>
              <input value={editAmount} onChange={(e) => setEditAmount(e.target.value)} className="mt-1 w-full input" />
            </div>
            <div>
              <label className="block text-sm font-medium">Status</label>
              <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="mt-1 w-full input">
                <option value="pending">pending</option>
                <option value="completed">completed</option>
                <option value="failed">failed</option>
                <option value="refunded">refunded</option>
                <option value="disputed">disputed</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => { setEditOpen(false); setSelectedPayment(null); }} className="px-4 py-2 border rounded">Cancel</button>
              <button onClick={async () => {
                try {
                  const payload: any = { status: editStatus };
                  const parsed = parseFloat(editAmount as any);
                  if (!Number.isNaN(parsed)) payload.amount = parsed;
                  const res = await api.put(`/payments/${selectedPayment._id}`, payload);
                  setPayments((prev) => prev.map((p) => p._id === selectedPayment._id ? res.data.data : p));
                  toast.success('Payment updated');
                  setEditOpen(false);
                  setSelectedPayment(null);
                } catch (err: any) {
                  console.error(err);
                  toast.error(err?.response?.data?.message || 'Failed to update payment');
                }
              }} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
            </div>
          </div>
        ) : <div>No payment selected.</div>}
      </Modal>
    </div>
  );
};

export default BillingInvoices;
