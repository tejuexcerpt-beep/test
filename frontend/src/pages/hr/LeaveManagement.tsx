import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Search,
  Filter,
  Download,
  RefreshCw,
  Plus,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  CalendarDays,
  AlertCircle,
  MessageSquare,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import DataTable, { Column } from '../../components/common/DataTable';

interface Leave {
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
    avatar: string;
  };
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: string;
  approvedBy: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  approvedAt: string;
  rejectedReason: string;
  createdAt: string;
}

interface LeaveStats {
  pending: number;
  approved: number;
  rejected: number;
  total: number;
}

const LeaveManagement: React.FC = () => {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [stats, setStats] = useState<LeaveStats | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);
  const [form, setForm] = useState({
    userId: '',
    type: 'casual',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [rejectReason, setRejectReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;

      const res = await api.get('/hr/leaves', { params });
      setLeaves(res.data.data);
      setPagination(res.data.pagination);
      setStats(res.data.stats);
    } catch (err) {
      toast.error('Failed to fetch leaves');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/hr/employees', { params: { limit: 100 } });
      setEmployees(res.data.data || []);
    } catch (err) {
      toast.error('Failed to fetch employees');
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [page, statusFilter, typeFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLeaves();
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/hr/leaves', form);
      toast.success('Leave request submitted successfully');
      setShowApplyModal(false);
      setForm({ userId: '', type: 'casual', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveLeave = async () => {
    if (!selectedLeave) return;
    setSubmitting(true);
    try {
      await api.put(`/hr/leaves/${selectedLeave._id}/status`, { status: 'approved' });
      toast.success('Leave approved successfully');
      setShowApproveModal(false);
      setSelectedLeave(null);
      fetchLeaves();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to approve leave');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectLeave = async () => {
    if (!selectedLeave) return;
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    setSubmitting(true);
    try {
      await api.put(`/hr/leaves/${selectedLeave._id}/status`, { 
        status: 'rejected',
        rejectedReason: rejectReason 
      });
      toast.success('Leave rejected');
      setShowRejectModal(false);
      setSelectedLeave(null);
      setRejectReason('');
      fetchLeaves();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reject leave');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, any> = {
      'pending': { variant: 'warning', label: '⏳ Pending' },
      'approved': { variant: 'success', label: '✅ Approved' },
      'rejected': { variant: 'danger', label: '❌ Rejected' },
      'cancelled': { variant: 'default', label: '🚫 Cancelled' },
    };
    return map[status] || map['pending'];
  };

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      'casual': 'Casual Leave',
      'sick': 'Sick Leave',
      'earned': 'Earned Leave',
      'maternity': 'Maternity Leave',
      'paternity': 'Paternity Leave',
      'compensatory': 'Compensatory Off',
      'unpaid': 'Unpaid Leave',
    };
    return map[type] || type;
  };

  const getTypeColor = (type: string) => {
    const map: Record<string, string> = {
      'casual': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      'sick': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      'earned': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      'maternity': 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
      'paternity': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      'compensatory': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      'unpaid': 'bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-400',
    };
    return map[type] || map['casual'];
  };

  const columns: Column<Leave>[] = [
    {
      header: 'Employee',
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-xs flex-shrink-0">
            {row.userId?.firstName?.[0]}{row.userId?.lastName?.[0]}
          </div>
          <div>
            <p className="font-medium text-sm">{row.userId?.firstName} {row.userId?.lastName}</p>
            <p className="text-xs text-gray-500">{row.employeeId?.employeeId}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Type',
      accessor: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(row.type)}`}>
          {getTypeLabel(row.type)}
        </span>
      ),
    },
    {
      header: 'Duration',
      accessor: (row) => (
        <div className="text-sm">
          <div>{new Date(row.startDate).toLocaleDateString()}</div>
          <div className="text-xs text-gray-500">→ {new Date(row.endDate).toLocaleDateString()}</div>
        </div>
      ),
    },
    {
      header: 'Days',
      accessor: (row) => <span className="font-medium">{row.days}</span>,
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
          {row.status === 'pending' && (
            <>
              <button
                onClick={() => { setSelectedLeave(row); setShowApproveModal(true); }}
                className="p-1.5 hover:bg-green-50 dark:hover:bg-green-900/20 rounded text-green-600"
                title="Approve"
              >
                <ThumbsUp size={15} />
              </button>
              <button
                onClick={() => { setSelectedLeave(row); setRejectReason(''); setShowRejectModal(true); }}
                className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-red-600"
                title="Reject"
              >
                <ThumbsDown size={15} />
              </button>
            </>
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
            <Calendar size={24} className="text-primary-600" />
            Leave Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage employee leave requests and track leave balances
          </p>
        </div>
        <button
          onClick={() => { setShowApplyModal(true); fetchEmployees(); }}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus size={18} /> Apply Leave
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard 
            label="Pending" 
            value={stats.pending} 
            icon={Clock} 
            color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" 
          />
          <StatCard 
            label="Approved" 
            value={stats.approved} 
            icon={CheckCircle} 
            color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" 
          />
          <StatCard 
            label="Rejected" 
            value={stats.rejected} 
            icon={XCircle} 
            color="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" 
          />
          <StatCard 
            label="Total" 
            value={stats.total} 
            icon={Users} 
            color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" 
          />
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by employee name..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[130px]"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="input-field w-auto min-w-[130px]"
          >
            <option value="">All Types</option>
            <option value="casual">Casual</option>
            <option value="sick">Sick</option>
            <option value="earned">Earned</option>
            <option value="maternity">Maternity</option>
            <option value="paternity">Paternity</option>
            <option value="compensatory">Compensatory</option>
            <option value="unpaid">Unpaid</option>
          </select>
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      {/* Leave Table */}
      <DataTable
        columns={columns}
        data={leaves}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No leave requests found."
      />

      {/* Apply Leave Modal */}
      <Modal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        title="Apply for Leave"
        size="md"
      >
        <form onSubmit={handleApplyLeave} className="space-y-4">
          <div>
            <label className="label-field">Select Employee *</label>
            <select
              required
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              className="input-field"
            >
              <option value="">Select employee...</option>
              {employees.map((emp: any) => (
                <option key={emp._id} value={emp.userId._id}>
                  {emp.userId.firstName} {emp.userId.lastName} ({emp.employeeId})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-field">Leave Type *</label>
            <select
              required
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="input-field"
            >
              <option value="casual">Casual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="earned">Earned Leave</option>
              <option value="maternity">Maternity Leave</option>
              <option value="paternity">Paternity Leave</option>
              <option value="compensatory">Compensatory Off</option>
              <option value="unpaid">Unpaid Leave</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Start Date *</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">End Date *</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-field">Reason *</label>
            <textarea
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="input-field"
              rows={3}
              placeholder="Please provide reason for leave..."
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </Modal>

      {/* Approve Leave Modal */}
      <Modal
        isOpen={showApproveModal}
        onClose={() => { setShowApproveModal(false); setSelectedLeave(null); }}
        title="Approve Leave Request"
      >
        <div className="space-y-4">
          {selectedLeave && (
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
              <p className="text-sm">
                <span className="font-medium">Employee:</span> {selectedLeave.userId?.firstName} {selectedLeave.userId?.lastName}
              </p>
              <p className="text-sm">
                <span className="font-medium">Type:</span> {getTypeLabel(selectedLeave.type)}
              </p>
              <p className="text-sm">
                <span className="font-medium">Duration:</span> {new Date(selectedLeave.startDate).toLocaleDateString()} → {new Date(selectedLeave.endDate).toLocaleDateString()}
              </p>
              <p className="text-sm">
                <span className="font-medium">Days:</span> {selectedLeave.days}
              </p>
              <p className="text-sm">
                <span className="font-medium">Reason:</span> {selectedLeave.reason}
              </p>
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={() => { setShowApproveModal(false); setSelectedLeave(null); }}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleApproveLeave}
              disabled={submitting}
              className="flex-1 btn-success"
            >
              {submitting ? 'Approving...' : 'Approve'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Reject Leave Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => { setShowRejectModal(false); setSelectedLeave(null); setRejectReason(''); }}
        title="Reject Leave Request"
      >
        <div className="space-y-4">
          {selectedLeave && (
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
              <p className="text-sm">
                <span className="font-medium">Employee:</span> {selectedLeave.userId?.firstName} {selectedLeave.userId?.lastName}
              </p>
              <p className="text-sm">
                <span className="font-medium">Type:</span> {getTypeLabel(selectedLeave.type)}
              </p>
              <p className="text-sm">
                <span className="font-medium">Duration:</span> {new Date(selectedLeave.startDate).toLocaleDateString()} → {new Date(selectedLeave.endDate).toLocaleDateString()}
              </p>
            </div>
          )}
          <div>
            <label className="label-field">Reason for Rejection *</label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Please provide reason for rejection..."
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => { setShowRejectModal(false); setSelectedLeave(null); setRejectReason(''); }}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleRejectLeave}
              disabled={submitting || !rejectReason.trim()}
              className="flex-1 btn-danger"
            >
              {submitting ? 'Rejecting...' : 'Reject'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default LeaveManagement;