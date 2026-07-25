// import React, { useEffect, useState } from 'react';
// import {
//   DollarSign, Wallet, Clock, Download, Search, Plus,
//   FileText, Calendar, CheckCircle, Eye, RefreshCw,
// } from 'lucide-react';
// import toast from 'react-hot-toast';
// import DataTable, { Column } from '../../components/common/DataTable';
// import Badge from '../../components/common/Badge';
// import Modal from '../../components/common/Modal';
// import { Employee, PayrollRecord } from '../../types/hr';
// import { getEmployees, getPayrolls, generatePayroll, markPayrollPaid, downloadPayslip } from '../../api/hr';

// const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// const currency = (n: number) => `₹${(n || 0).toLocaleString('en-IN')}`;

// const PayrollManagement: React.FC = () => {
//   const now = new Date();
//   const [month, setMonth] = useState(now.getMonth() + 1);
//   const [year, setYear] = useState(now.getFullYear());
//   const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
//   const [employees, setEmployees] = useState<Employee[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [showGenerate, setShowGenerate] = useState(false);
//   const [genForm, setGenForm] = useState({ employeeId: '', bonus: 0, otherDeductions: 0 });

//   const fetchPayrolls = async () => {
//     setLoading(true);
//     try {
//       const res = await getPayrolls({ month, year, limit: 100 });
//       setPayrolls(res.data);
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to load payroll');
//     }
//     setLoading(false);
//   };

//   useEffect(() => { fetchPayrolls(); }, [month, year]);
//   useEffect(() => { getEmployees({ limit: 200, status: 'active' }).then((res) => setEmployees(res.data)).catch(() => {}); }, []);

//   const summary = payrolls.reduce(
//     (acc, p) => ({
//       totalGross: acc.totalGross + p.grossSalary,
//       totalNet: acc.totalNet + p.netSalary,
//       paid: acc.paid + (p.status === 'paid' ? p.netSalary : 0),
//       pending: acc.pending + (p.status !== 'paid' ? p.netSalary : 0),
//     }),
//     { totalGross: 0, totalNet: 0, paid: 0, pending: 0 }
//   );

//   const filtered = payrolls.filter((p) => {
//     const name = `${p.employeeId?.userId?.firstName || ''} ${p.employeeId?.userId?.lastName || ''}`.toLowerCase();
//     return name.includes(searchTerm.toLowerCase()) || (p.employeeId?.department || '').toLowerCase().includes(searchTerm.toLowerCase());
//   });

//   const handleGenerate = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!genForm.employeeId) return toast.error('Select an employee');
//     try {
//       await generatePayroll({ employeeId: genForm.employeeId, month, year, bonus: Number(genForm.bonus), otherDeductions: Number(genForm.otherDeductions) });
//       toast.success('Payslip generated');
//       setShowGenerate(false);
//       setGenForm({ employeeId: '', bonus: 0, otherDeductions: 0 });
//       fetchPayrolls();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to generate payslip');
//     }
//   };

//   const handleMarkPaid = async (p: PayrollRecord) => {
//     try {
//       await markPayrollPaid(p._id);
//       toast.success('Marked as paid');
//       fetchPayrolls();
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'Failed to update status');
//     }
//   };

//   const handleDownload = (p: PayrollRecord) => {
//     const name = p.employeeId?.userId ? `${p.employeeId.userId.firstName}-${p.employeeId.userId.lastName}` : p.employeeId?.employeeId;
//     downloadPayslip(p._id, `payslip-${name}-${p.month}-${p.year}.pdf`).catch(() => toast.error('Failed to download payslip'));
//   };

//   const columns: Column<PayrollRecord>[] = [
//     {
//       header: 'Employee',
//       accessor: (p) => (
//         <div className="flex items-center gap-2">
//           <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-bold">
//             {p.employeeId?.userId ? `${p.employeeId.userId.firstName[0]}${p.employeeId.userId.lastName[0]}` : '—'}
//           </div>
//           <span className="font-medium">{p.employeeId?.userId ? `${p.employeeId.userId.firstName} ${p.employeeId.userId.lastName}` : '—'}</span>
//         </div>
//       ),
//     },
//     { header: 'Department', accessor: (p) => p.employeeId?.department || '—' },
//     { header: 'Gross', accessor: (p) => currency(p.grossSalary), className: 'text-right' },
//     { header: 'Deductions', accessor: (p) => <span className="text-red-600">{currency(p.totalDeductions)}</span>, className: 'text-right' },
//     { header: 'Net Pay', accessor: (p) => <span className="font-bold">{currency(p.netSalary)}</span>, className: 'text-right' },
//     { header: 'Status', accessor: (p) => <Badge variant={p.status === 'paid' ? 'success' : p.status === 'generated' ? 'warning' : 'default'}>{p.status}</Badge> },
//     {
//       header: 'Actions',
//       accessor: (p) => (
//         <div className="flex gap-1">
//           {p.status !== 'paid' && (
//             <button onClick={() => handleMarkPaid(p)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded" title="Mark as Paid">
//               <CheckCircle size={16} className="text-green-500" />
//             </button>
//           )}
//           <button onClick={() => handleDownload(p)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded" title="Download Payslip">
//             <Download size={16} className="text-blue-500" />
//           </button>
//         </div>
//       ),
//     },
//   ];

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-2xl font-bold">Payroll Management</h1>
//           <p className="text-sm text-gray-500">Manage employee salaries, bonuses, and deductions</p>
//         </div>
//         <button onClick={() => setShowGenerate(true)} className="btn-primary text-sm px-4 py-1.5 flex items-center gap-2">
//           <FileText size={16} /> Generate Payslip
//         </button>
//       </div>

//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         {[
//           { label: 'Total Gross', value: currency(summary.totalGross), icon: DollarSign, color: 'blue' },
//           { label: 'Total Net Payable', value: currency(summary.totalNet), icon: Wallet, color: 'purple' },
//           { label: 'Paid', value: currency(summary.paid), icon: CheckCircle, color: 'green' },
//           { label: 'Pending', value: currency(summary.pending), icon: Clock, color: 'orange' },
//         ].map((stat) => (
//           <div key={stat.label} className="card hover:shadow-lg transition-shadow">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-sm text-gray-500">{stat.label}</p>
//                 <p className="text-2xl font-bold">{stat.value}</p>
//               </div>
//               <div className={`p-3 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-full`}>
//                 <stat.icon size={24} className={`text-${stat.color}-600 dark:text-${stat.color}-400`} />
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
//         <div className="flex items-center gap-2">
//           <Calendar size={18} className="text-gray-500" />
//           <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="input-field py-1.5">
//             {monthNames.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
//           </select>
//           <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="input-field py-1.5">
//             {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((y) => <option key={y} value={y}>{y}</option>)}
//           </select>
//           <button onClick={fetchPayrolls} className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-1">
//             <RefreshCw size={14} /> Refresh
//           </button>
//         </div>
//       </div>

//       <div className="card overflow-hidden p-0">
//         <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-200 dark:border-gray-800 gap-3">
//           <h3 className="font-semibold">Employee Payroll — {monthNames[month - 1]} {year}</h3>
//           <div className="relative">
//             <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//             <input type="text" placeholder="Search employees..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field py-1.5 pl-9 text-sm" />
//           </div>
//         </div>
//         <DataTable columns={columns} data={filtered} loading={loading} emptyMessage="No payroll generated for this month yet." />
//       </div>

//       <Modal isOpen={showGenerate} onClose={() => setShowGenerate(false)} title={`Generate Payslip — ${monthNames[month - 1]} ${year}`}>
//         <form onSubmit={handleGenerate} className="space-y-4">
//           <div>
//             <label className="label-field">Employee *</label>
//             <select required value={genForm.employeeId} onChange={(e) => setGenForm({ ...genForm, employeeId: e.target.value })} className="input-field">
//               <option value="">Select employee</option>
//               {employees
//               .filter((e): e is typeof e & { userId: NonNullable<typeof e.userId> } => e.userId !== null)
//               .map((e) => (
//                 <option key={e._id} value={e._id}>{e.userId.firstName} {e.userId.lastName} ({e.employeeId})</option>
//               ))}
//             </select>
//           </div>
//           <div className="grid grid-cols-2 gap-3">
//             <div>
//               <label className="label-field">Bonus (₹)</label>
//               <input type="number" min={0} value={genForm.bonus} onChange={(e) => setGenForm({ ...genForm, bonus: Number(e.target.value) })} className="input-field" />
//             </div>
//             <div>
//               <label className="label-field">Other Deductions (₹)</label>
//               <input type="number" min={0} value={genForm.otherDeductions} onChange={(e) => setGenForm({ ...genForm, otherDeductions: Number(e.target.value) })} className="input-field" />
//             </div>
//           </div>
//           <p className="text-xs text-gray-500">Basic, HRA, DA & special allowance are pulled from the employee's salary structure. PF (12% of basic), ESI (0.75% if gross ≤ ₹21,000) and professional tax are calculated automatically. Approved loss-of-pay days for the month are deducted proportionally.</p>
//           <div className="flex gap-3 pt-2">
//             <button type="submit" className="btn-primary flex-1">Generate</button>
//             <button type="button" onClick={() => setShowGenerate(false)} className="btn-secondary flex-1">Cancel</button>
//           </div>
//         </form>
//       </Modal>
//     </div>
//   );
// };

// export default PayrollManagement;




















import React, { useEffect, useState } from 'react';
import {
  Wallet,
  Download,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Calendar,
  Banknote,
  FileText,
  Printer,
  TrendingUp,
  TrendingDown,
  DollarSign
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import DataTable, { Column } from '../../components/common/DataTable';

interface Payroll {
  _id: string;
  employeeId: {
    _id: string;
    employeeId: string;
    department: string;
    designation: string;
  };
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  month: string;
  year: number;
  grossEarnings: number;
  totalDeductions: number;
  netPay: number;
  status: string;
  processedAt: string;
  paidAt: string;
  payslipUrl: string;
}

interface PayrollStats {
  total: number;
  draft: number;
  processed: number;
  paid: number;
  totalAmount: number;
}

const PayrollManagement: React.FC = () => {
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [stats, setStats] = useState<PayrollStats | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generateForm, setGenerateForm] = useState({
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear(),
    employees: [] as string[],
  });

  const fetchPayrolls = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      if (monthFilter) params.month = monthFilter;
      if (yearFilter) params.year = yearFilter;

      const res = await api.get('/hr/payrolls', { params });
      setPayrolls(res.data.data || []);
      setPagination(res.data.pagination);
      setStats(res.data.stats || null);
    } catch (err) {
      toast.error('Failed to fetch payrolls');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayrolls();
  }, [page, statusFilter, monthFilter, yearFilter]);

  const handleGeneratePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      await api.post('/hr/payrolls/generate', generateForm);
      toast.success('Payroll generated successfully');
      setShowGenerateModal(false);
      fetchPayrolls();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to generate payroll');
    } finally {
      setGenerating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, any> = {
      'draft': { variant: 'warning', label: '📝 Draft' },
      'processed': { variant: 'info', label: '🔄 Processed' },
      'paid': { variant: 'success', label: '✅ Paid' },
      'cancelled': { variant: 'danger', label: '❌ Cancelled' },
    };
    return map[status] || map['draft'];
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const columns: Column<Payroll>[] = [
    {
      header: 'Employee',
      accessor: (row) => (
        <div>
          <p className="font-medium text-sm">{row.userId?.firstName} {row.userId?.lastName}</p>
          <p className="text-xs text-gray-500">{row.employeeId?.employeeId}</p>
        </div>
      ),
    },
    {
      header: 'Department',
      accessor: (row) => row.employeeId?.department || '—',
    },
    {
      header: 'Month',
      accessor: (row) => `${row.month} ${row.year}`,
    },
    {
      header: 'Gross',
      accessor: (row) => formatCurrency(row.grossEarnings || 0),
    },
    {
      header: 'Net Pay',
      accessor: (row) => (
        <span className="font-semibold text-green-600">
          {formatCurrency(row.netPay || 0)}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge variant={getStatusBadge(row.status).variant as any}>
          {getStatusBadge(row.status).label}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => { setSelectedPayroll(row); setShowDetailModal(true); }}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            <Eye size={15} />
          </button>
          {row.payslipUrl && (
            <a
              href={row.payslipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded text-blue-600"
            >
              <Download size={15} />
            </a>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Wallet size={24} className="text-primary-600" />
            Payroll Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage employee salaries and payroll processing
          </p>
        </div>
        <button
          onClick={() => setShowGenerateModal(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus size={18} /> Generate Payroll
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard 
            label="Total Payroll" 
            value={stats.total} 
            icon={Users} 
            color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" 
          />
          <StatCard 
            label="Draft" 
            value={stats.draft} 
            icon={Clock} 
            color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" 
          />
          <StatCard 
            label="Processed" 
            value={stats.processed} 
            icon={RefreshCw} 
            color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" 
          />
          <StatCard 
            label="Total Amount" 
            value={formatCurrency(stats.totalAmount || 0)} 
            icon={DollarSign} 
            color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" 
          />
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[130px]"
          >
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="processed">Processed</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="input-field w-auto min-w-[130px]"
          >
            <option value="">All Months</option>
            {months.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="input-field w-auto min-w-[100px]"
          >
            <option value="">All Years</option>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button onClick={() => fetchPayrolls()} className="btn-secondary flex items-center gap-1">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {/* Payroll Table */}
      <DataTable
        columns={columns}
        data={payrolls}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No payroll records found."
      />

      {/* Generate Payroll Modal */}
      <Modal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        title="Generate Payroll"
        size="md"
      >
        <form onSubmit={handleGeneratePayroll} className="space-y-4">
          <div>
            <label className="label-field">Month</label>
            <select
              value={generateForm.month}
              onChange={(e) => setGenerateForm({ ...generateForm, month: e.target.value })}
              className="input-field"
            >
              {months.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-field">Year</label>
            <select
              value={generateForm.year}
              onChange={(e) => setGenerateForm({ ...generateForm, year: Number(e.target.value) })}
              className="input-field"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={generating}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {generating ? 'Generating...' : 'Generate Payroll'}
          </button>
        </form>
      </Modal>

      {/* Payroll Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => { setShowDetailModal(false); setSelectedPayroll(null); }}
        title={`Payroll Details - ${selectedPayroll?.month} ${selectedPayroll?.year}`}
        size="lg"
      >
        {selectedPayroll && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Employee</p>
                <p className="font-medium">{selectedPayroll.userId?.firstName} {selectedPayroll.userId?.lastName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Employee ID</p>
                <p className="font-medium">{selectedPayroll.employeeId?.employeeId}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Department</p>
                <p className="font-medium">{selectedPayroll.employeeId?.department}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <Badge variant={getStatusBadge(selectedPayroll.status).variant as any}>
                  {getStatusBadge(selectedPayroll.status).label}
                </Badge>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-800 pt-4">
              <h4 className="font-semibold mb-3">Salary Breakdown</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Gross Earnings</p>
                  <p className="text-lg font-bold text-green-600">
                    {formatCurrency(selectedPayroll.grossEarnings || 0)}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Total Deductions</p>
                  <p className="text-lg font-bold text-red-600">
                    {formatCurrency(selectedPayroll.totalDeductions || 0)}
                  </p>
                </div>
              </div>
              <div className="mt-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500">Net Pay</p>
                <p className="text-2xl font-bold text-primary-600">
                  {formatCurrency(selectedPayroll.netPay || 0)}
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => { setShowDetailModal(false); setSelectedPayroll(null); }}
                className="flex-1 btn-secondary"
              >
                Close
              </button>
              {selectedPayroll.payslipUrl && (
                <a
                  href={selectedPayroll.payslipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  <Download size={16} /> Download Payslip
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PayrollManagement;