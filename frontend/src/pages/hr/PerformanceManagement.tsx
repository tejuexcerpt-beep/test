import React, { useEffect, useState } from 'react';
import {
  Star,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Download,
  RefreshCw,
  Award,
  UserCheck,
  UserX,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Target,
  BarChart3,
  ClipboardCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import DataTable, { Column } from '../../components/common/DataTable';

interface Review {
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
  reviewerId: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  title: string;
  type: string;
  period: string;
  criteria: {
    name: string;
    rating: number;
    comments: string;
  }[];
  overallRating: number;
  strengths: string[];
  weaknesses: string[];
  goals: {
    title: string;
    status: string;
    deadline: string;
  }[];
  status: string;
  submittedAt: string;
  reviewedAt: string;
  createdAt: string;
}

interface ReviewStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  averageRating: number;
}

const PerformanceManagement: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [form, setForm] = useState({
    employeeId: '',
    reviewerId: '',
    title: '',
    type: 'quarterly',
    period: '',
    criteria: [
      { name: 'Quality of Work', rating: 0, comments: '' },
      { name: 'Productivity', rating: 0, comments: '' },
      { name: 'Communication', rating: 0, comments: '' },
      { name: 'Teamwork', rating: 0, comments: '' },
      { name: 'Problem Solving', rating: 0, comments: '' },
      { name: 'Leadership', rating: 0, comments: '' },
      { name: 'Attendance', rating: 0, comments: '' },
      { name: 'Punctuality', rating: 0, comments: '' },
    ],
    strengths: [''],
    weaknesses: [''],
  });
  const [submitting, setSubmitting] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const [reviewers, setReviewers] = useState<any[]>([]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      const res = await api.get('/hr/performance/reviews', { params });
      setReviews(res.data.data || []);
      setPagination(res.data.pagination);
      setStats(res.data.stats || null);
    } catch (err) {
      toast.error('Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/hr/employees', { params: { limit: 100 } });
      setEmployees(res.data.data || []);
      // Also get reviewers (managers and HR)
      const reviewersRes = await api.get('/hr/employees', { 
        params: { limit: 100, department: 'Human Resources' } 
      });
      setReviewers(reviewersRes.data.data || []);
    } catch (err) {
      toast.error('Failed to fetch employees');
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [page]);

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const criteria = form.criteria.filter(c => c.name.trim());
      const strengths = form.strengths.filter(s => s.trim());
      const weaknesses = form.weaknesses.filter(w => w.trim());
      await api.post('/hr/performance/reviews', { 
        ...form, 
        criteria, 
        strengths, 
        weaknesses 
      });
      toast.success('Review created successfully');
      setShowCreateModal(false);
      setForm({
        employeeId: '',
        reviewerId: '',
        title: '',
        type: 'quarterly',
        period: '',
        criteria: [
          { name: 'Quality of Work', rating: 0, comments: '' },
          { name: 'Productivity', rating: 0, comments: '' },
          { name: 'Communication', rating: 0, comments: '' },
          { name: 'Teamwork', rating: 0, comments: '' },
          { name: 'Problem Solving', rating: 0, comments: '' },
          { name: 'Leadership', rating: 0, comments: '' },
          { name: 'Attendance', rating: 0, comments: '' },
          { name: 'Punctuality', rating: 0, comments: '' },
        ],
        strengths: [''],
        weaknesses: [''],
      });
      fetchReviews();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create review');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, any> = {
      'pending': { variant: 'warning', label: '⏳ Pending' },
      'in_progress': { variant: 'info', label: '🔄 In Progress' },
      'completed': { variant: 'success', label: '✅ Completed' },
      'cancelled': { variant: 'danger', label: '❌ Cancelled' },
    };
    return map[status] || map['pending'];
  };

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      'quarterly': 'Quarterly',
      'annual': 'Annual',
      'probation': 'Probation',
      'promotion': 'Promotion',
      'self': 'Self Assessment',
      'peer': 'Peer Review',
      '360': '360 Degree',
    };
    return map[type] || type;
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            className={`${
              star <= rating
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-gray-300 dark:text-gray-600'
            }`}
          />
        ))}
        <span className="ml-1 text-xs text-gray-500">({rating.toFixed(1)})</span>
      </div>
    );
  };

  const columns: Column<Review>[] = [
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
      header: 'Review',
      accessor: (row) => (
        <div>
          <p className="font-medium text-sm">{row.title}</p>
          <p className="text-xs text-gray-500">{getTypeLabel(row.type)}</p>
        </div>
      ),
    },
    {
      header: 'Reviewer',
      accessor: (row) => row.reviewerId?.firstName || '—',
    },
    {
      header: 'Period',
      accessor: (row) => row.period || '—',
    },
    {
      header: 'Rating',
      accessor: (row) => renderStars(row.overallRating || 0),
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
            onClick={() => { setSelectedReview(row); setShowDetailModal(true); }}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => { /* Edit review */ }}
            className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded text-blue-600"
          >
            <Edit size={15} />
          </button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader size={48} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Star size={24} className="text-primary-600" />
            Performance Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage employee performance reviews and appraisals
          </p>
        </div>
        <button
          onClick={() => { setShowCreateModal(true); fetchEmployees(); }}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus size={18} /> Create Review
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard 
            label="Total Reviews" 
            value={stats.total} 
            icon={ClipboardCheck} 
            color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" 
          />
          <StatCard 
            label="Pending" 
            value={stats.pending} 
            icon={Clock} 
            color="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" 
          />
          <StatCard 
            label="Completed" 
            value={stats.completed} 
            icon={CheckCircle} 
            color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" 
          />
          <StatCard 
            label="Avg Rating" 
            value={stats.averageRating?.toFixed(1) || 0} 
            icon={Star} 
            color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" 
          />
        </div>
      )}

      {/* Review Table */}
      <DataTable
        columns={columns}
        data={reviews}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No performance reviews found."
      />

      {/* Create Review Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Performance Review"
        size="lg"
      >
        <form onSubmit={handleCreateReview} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Employee *</label>
              <select
                required
                value={form.employeeId}
                onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                className="input-field"
              >
                <option value="">Select employee...</option>
                {employees.map((emp: any) => (
                  <option key={emp._id} value={emp.userId._id}>
                    {emp.userId.firstName} {emp.userId.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Reviewer *</label>
              <select
                required
                value={form.reviewerId}
                onChange={(e) => setForm({ ...form, reviewerId: e.target.value })}
                className="input-field"
              >
                <option value="">Select reviewer...</option>
                {reviewers.map((emp: any) => (
                  <option key={emp._id} value={emp.userId._id}>
                    {emp.userId.firstName} {emp.userId.lastName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label-field">Review Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
              placeholder="e.g., Q1 Performance Review"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Review Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              >
                <option value="quarterly">Quarterly</option>
                <option value="annual">Annual</option>
                <option value="probation">Probation</option>
                <option value="promotion">Promotion</option>
                <option value="self">Self Assessment</option>
                <option value="peer">Peer Review</option>
                <option value="360">360 Degree</option>
              </select>
            </div>
            <div>
              <label className="label-field">Period</label>
              <input
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="input-field"
                placeholder="e.g., Jan-Mar 2024"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Criteria & Ratings</label>
            {form.criteria.map((criterion, index) => (
              <div key={index} className="flex items-center gap-3 mb-2">
                <span className="text-sm flex-1">{criterion.name}</span>
                <select
                  value={criterion.rating}
                  onChange={(e) => {
                    const newCriteria = [...form.criteria];
                    newCriteria[index].rating = Number(e.target.value);
                    setForm({ ...form, criteria: newCriteria });
                  }}
                  className="input-field w-20 text-sm py-1"
                >
                  {[0, 1, 2, 3, 4, 5].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <input
                  value={criterion.comments}
                  onChange={(e) => {
                    const newCriteria = [...form.criteria];
                    newCriteria[index].comments = e.target.value;
                    setForm({ ...form, criteria: newCriteria });
                  }}
                  className="input-field flex-1 text-sm py-1"
                  placeholder="Comments..."
                />
              </div>
            ))}
          </div>

          <div>
            <label className="label-field">Strengths</label>
            {form.strengths.map((strength, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  value={strength}
                  onChange={(e) => {
                    const newStrengths = [...form.strengths];
                    newStrengths[index] = e.target.value;
                    setForm({ ...form, strengths: newStrengths });
                  }}
                  className="input-field flex-1"
                  placeholder="Strength..."
                />
                <button
                  type="button"
                  onClick={() => {
                    const newStrengths = form.strengths.filter((_, i) => i !== index);
                    setForm({ ...form, strengths: newStrengths });
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setForm({ ...form, strengths: [...form.strengths, ''] })}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              + Add Strength
            </button>
          </div>

          <div>
            <label className="label-field">Weaknesses</label>
            {form.weaknesses.map((weakness, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  value={weakness}
                  onChange={(e) => {
                    const newWeaknesses = [...form.weaknesses];
                    newWeaknesses[index] = e.target.value;
                    setForm({ ...form, weaknesses: newWeaknesses });
                  }}
                  className="input-field flex-1"
                  placeholder="Area for improvement..."
                />
                <button
                  type="button"
                  onClick={() => {
                    const newWeaknesses = form.weaknesses.filter((_, i) => i !== index);
                    setForm({ ...form, weaknesses: newWeaknesses });
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setForm({ ...form, weaknesses: [...form.weaknesses, ''] })}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              + Add Weakness
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {submitting ? 'Creating...' : 'Create Review'}
          </button>
        </form>
      </Modal>

      {/* Review Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => { setShowDetailModal(false); setSelectedReview(null); }}
        title="Review Details"
        size="lg"
      >
        {selectedReview && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Employee</p>
                <p className="font-medium">{selectedReview.userId?.firstName} {selectedReview.userId?.lastName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Reviewer</p>
                <p className="font-medium">{selectedReview.reviewerId?.firstName || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Title</p>
                <p>{selectedReview.title}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Type</p>
                <p>{getTypeLabel(selectedReview.type)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Period</p>
                <p>{selectedReview.period || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <Badge variant={getStatusBadge(selectedReview.status).variant as any}>
                  {getStatusBadge(selectedReview.status).label}
                </Badge>
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-2">Overall Rating</p>
              <div className="bg-primary-50 dark:bg-primary-900/20 rounded-lg p-3 text-center">
                {renderStars(selectedReview.overallRating || 0)}
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-2">Criteria Breakdown</p>
              <div className="space-y-2">
                {selectedReview.criteria?.map((criterion, index) => (
                  <div key={index} className="flex items-center gap-3 text-sm border-b border-gray-100 dark:border-gray-800 pb-2">
                    <span className="flex-1">{criterion.name}</span>
                    <span className="text-yellow-500">{'★'.repeat(criterion.rating)}</span>
                    <span className="text-xs text-gray-500">{criterion.comments}</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedReview.strengths && selectedReview.strengths.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-2">Strengths</p>
                <div className="flex flex-wrap gap-2">
                  {selectedReview.strengths.map((strength, i) => (
                    <span key={i} className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg text-sm">
                      ✓ {strength}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedReview.weaknesses && selectedReview.weaknesses.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-2">Areas for Improvement</p>
                <div className="flex flex-wrap gap-2">
                  {selectedReview.weaknesses.map((weakness, i) => (
                    <span key={i} className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-sm">
                      ⚠ {weakness}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => { setShowDetailModal(false); setSelectedReview(null); }}
              className="btn-secondary w-full"
            >
              Close
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PerformanceManagement;