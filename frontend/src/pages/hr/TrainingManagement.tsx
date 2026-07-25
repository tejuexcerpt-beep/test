import React, { useEffect, useState } from 'react';
import {
  GraduationCap,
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
  Play,
  BookOpen
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import DataTable, { Column } from '../../components/common/DataTable';

interface Training {
  _id: string;
  title: string;
  type: string;
  department: string;
  description: string;
  startDate: string;
  endDate: string;
  duration: string;
  trainer: string;
  location: string;
  capacity: number;
  enrolled: number;
  completed: number;
  status: string;
  createdAt: string;
}

interface TrainingStats {
  total: number;
  active: number;
  completed: number;
  upcoming: number;
  enrolled: number;
}

const TrainingManagement: React.FC = () => {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [stats, setStats] = useState<TrainingStats | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);
  const [form, setForm] = useState({
    title: '',
    type: 'technical',
    department: 'Engineering',
    description: '',
    startDate: '',
    endDate: '',
    duration: '',
    trainer: '',
    location: '',
    capacity: 10,
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchTrainings = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      const res = await api.get('/hr/trainings', { params });
      setTrainings(res.data.data || []);
      setPagination(res.data.pagination);
      setStats(res.data.stats || null);
    } catch (err) {
      toast.error('Failed to fetch trainings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainings();
  }, [page]);

  const handleCreateTraining = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/hr/trainings', form);
      toast.success('Training created successfully');
      setShowCreateModal(false);
      setForm({
        title: '',
        type: 'technical',
        department: 'Engineering',
        description: '',
        startDate: '',
        endDate: '',
        duration: '',
        trainer: '',
        location: '',
        capacity: 10,
      });
      fetchTrainings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create training');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, any> = {
      'scheduled': { variant: 'info', label: '📅 Scheduled' },
      'active': { variant: 'success', label: '🟢 Active' },
      'completed': { variant: 'default', label: '✅ Completed' },
      'cancelled': { variant: 'danger', label: '❌ Cancelled' },
    };
    return map[status] || map['scheduled'];
  };

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      'technical': 'Technical',
      'soft_skills': 'Soft Skills',
      'compliance': 'Compliance',
      'leadership': 'Leadership',
      'onboarding': 'Onboarding',
      'product': 'Product Training',
    };
    return map[type] || type;
  };

  const columns: Column<Training>[] = [
    {
      header: 'Training',
      accessor: (row) => (
        <div>
          <p className="font-medium">{row.title}</p>
          <p className="text-xs text-gray-500">{row.type}</p>
        </div>
      ),
    },
    {
      header: 'Department',
      accessor: (row) => row.department || '—',
    },
    {
      header: 'Date',
      accessor: (row) => (
        <div className="text-sm">
          <div>{new Date(row.startDate).toLocaleDateString()}</div>
          <div className="text-xs text-gray-500">→ {new Date(row.endDate).toLocaleDateString()}</div>
        </div>
      ),
    },
    {
      header: 'Duration',
      accessor: (row) => row.duration || '—',
    },
    {
      header: 'Enrolled',
      accessor: (row) => `${row.enrolled}/${row.capacity}`,
    },
    {
      header: 'Completed',
      accessor: (row) => row.completed || 0,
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
            onClick={() => { setSelectedTraining(row); setShowDetailModal(true); }}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => { /* Edit training */ }}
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
            <GraduationCap size={24} className="text-primary-600" />
            Training Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage employee training programs and track completion
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus size={18} /> Create Training
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <StatCard label="Total" value={stats.total} icon={GraduationCap} />
          <StatCard label="Active" value={stats.active} icon={Play} color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" />
          <StatCard label="Upcoming" value={stats.upcoming} icon={Calendar} color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
          <StatCard label="Completed" value={stats.completed} icon={Award} color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
          <StatCard label="Enrolled" value={stats.enrolled} icon={Users} color="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" />
        </div>
      )}

      {/* Training Table */}
      <DataTable
        columns={columns}
        data={trainings}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No training programs found. Create your first training!"
      />

      {/* Create Training Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Training Program"
        size="lg"
      >
        <form onSubmit={handleCreateTraining} className="space-y-4">
          <div>
            <label className="label-field">Training Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
              placeholder="e.g., Advanced VLSI Design"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              >
                <option value="technical">Technical</option>
                <option value="soft_skills">Soft Skills</option>
                <option value="compliance">Compliance</option>
                <option value="leadership">Leadership</option>
                <option value="onboarding">Onboarding</option>
                <option value="product">Product Training</option>
              </select>
            </div>
            <div>
              <label className="label-field">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="input-field"
              >
                <option value="Engineering">Engineering</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Operations">Operations</option>
                <option value="IT">IT</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-field">Description *</label>
            <textarea
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
              rows={3}
              placeholder="Training program description..."
            />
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Duration</label>
              <input
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="input-field"
                placeholder="e.g., 3 days"
              />
            </div>
            <div>
              <label className="label-field">Trainer</label>
              <input
                value={form.trainer}
                onChange={(e) => setForm({ ...form, trainer: e.target.value })}
                className="input-field"
                placeholder="Trainer name"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="input-field"
                placeholder="Training location"
              />
            </div>
            <div>
              <label className="label-field">Capacity</label>
              <input
                type="number"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                className="input-field"
                placeholder="Max participants"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {submitting ? 'Creating...' : 'Create Training'}
          </button>
        </form>
      </Modal>

      {/* Training Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => { setShowDetailModal(false); setSelectedTraining(null); }}
        title="Training Details"
        size="lg"
      >
        {selectedTraining && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Title</p>
                <p className="font-medium">{selectedTraining.title}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Type</p>
                <p>{getTypeLabel(selectedTraining.type)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Department</p>
                <p>{selectedTraining.department || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <Badge variant={getStatusBadge(selectedTraining.status).variant as any}>
                  {getStatusBadge(selectedTraining.status).label}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Duration</p>
                <p>{selectedTraining.duration || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Trainer</p>
                <p>{selectedTraining.trainer || '—'}</p>
              </div>
            </div>

            {selectedTraining.description && (
              <div>
                <p className="text-xs text-gray-500 mb-2">Description</p>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-sm">
                  {selectedTraining.description}
                </div>
              </div>
            )}

            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-xs text-gray-500">Enrolled</p>
                  <p className="text-xl font-bold text-blue-600">{selectedTraining.enrolled}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Completed</p>
                  <p className="text-xl font-bold text-green-600">{selectedTraining.completed}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Capacity</p>
                  <p className="text-xl font-bold text-gray-600">{selectedTraining.capacity}</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => { setShowDetailModal(false); setSelectedTraining(null); }}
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

export default TrainingManagement;