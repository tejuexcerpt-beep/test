import React, { useEffect, useState } from 'react';
import { 
  Eye, 
  Search, 
  GraduationCap, 
  Award, 
  CheckCircle, 
  Clock, 
  User,
  Calendar,
  BarChart3
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';

interface Admission {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  progress: number;
  admissionDate: string;
  completedAt?: string;
  courseId?: { title: string; thumbnail: string };
  certificateId?: { certificateId: string; pdfUrl: string };
  certificateIssued: boolean;
  feedbackGiven: boolean;
  studentId?: { firstName: string; lastName: string; avatar: string };
}

interface AdmissionStats {
  total: number;
  active: number;
  inProgress: number;
  completed: number;
  dropped: number;
  certificatesIssued: number;
}

const PartnerAdmissions: React.FC = () => {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [stats, setStats] = useState<AdmissionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedAdmission, setSelectedAdmission] = useState<Admission | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [generatingCertificate, setGeneratingCertificate] = useState<string | null>(null);

  const fetchAdmissions = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/partner/admissions', { params });
      setAdmissions(res.data.data);
      setStats(res.data.stats);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error('Failed to fetch admissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmissions();
  }, [page, statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchAdmissions();
  };

  const handleGenerateCertificate = async (admissionId: string) => {
    setGeneratingCertificate(admissionId);
    try {
      await api.post(`/partner/admissions/${admissionId}/generate-certificate`);
      toast.success('Certificate generated successfully!');
      fetchAdmissions();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to generate certificate');
    } finally {
      setGeneratingCertificate(null);
    }
  };

  const getStatusBadgeVariant = (status: string): any => {
    const map: Record<string, any> = {
      'active': 'info',
      'in_progress': 'warning',
      'completed': 'success',
      'dropped': 'danger',
      'pending': 'default',
    };
    return map[status] || 'default';
  };

  const columns: Column<Admission>[] = [
    {
      header: 'Student',
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-sm flex-shrink-0">
            {row.firstName?.[0]}{row.lastName?.[0]}
          </div>
          <div>
            <p className="font-medium text-sm">{row.firstName} {row.lastName}</p>
            <p className="text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Course',
      accessor: (row) => row.courseId?.title || '—',
    },
    {
      header: 'Progress',
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-20 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-600 rounded-full"
              style={{ width: `${row.progress || 0}%` }}
            />
          </div>
          <span className="text-xs">{row.progress || 0}%</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge variant={getStatusBadgeVariant(row.status)}>
          {row.status.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      header: 'Certificate',
      accessor: (row) => (
        row.certificateIssued ? (
          <Badge variant="success">✅ Issued</Badge>
        ) : row.status === 'completed' ? (
          <button
            onClick={() => handleGenerateCertificate(row._id)}
            disabled={generatingCertificate === row._id}
            className="btn-primary text-xs px-2 py-1"
          >
            {generatingCertificate === row._id ? 'Generating...' : 'Generate'}
          </button>
        ) : (
          <span className="text-xs text-gray-400">Pending</span>
        )
      ),
    },
    {
      header: 'Date',
      accessor: (row) => new Date(row.admissionDate).toLocaleDateString(),
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <button
          onClick={() => { setSelectedAdmission(row); setShowDetailsModal(true); }}
          className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1"
        >
          <Eye size={14} /> View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <GraduationCap size={24} className="text-primary-600" />
          Student Admissions
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Manage all your admitted students and track their progress
        </p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="card text-center py-2">
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-lg font-bold">{stats.total}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-blue-500">
            <p className="text-xs text-gray-500">Active</p>
            <p className="text-lg font-bold text-blue-600">{stats.active}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-yellow-500">
            <p className="text-xs text-gray-500">In Progress</p>
            <p className="text-lg font-bold text-yellow-600">{stats.inProgress}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-green-500">
            <p className="text-xs text-gray-500">Completed</p>
            <p className="text-lg font-bold text-green-600">{stats.completed}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-red-500">
            <p className="text-xs text-gray-500">Dropped</p>
            <p className="text-lg font-bold text-red-600">{stats.dropped}</p>
          </div>
          <div className="card text-center py-2 border-l-4 border-purple-500">
            <p className="text-xs text-gray-500">Certificates</p>
            <p className="text-lg font-bold text-purple-600">{stats.certificatesIssued}</p>
          </div>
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
              placeholder="Search by name, email, phone..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[130px]"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="dropped">Dropped</option>
          </select>
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      {/* Admissions Table */}
      <DataTable
        columns={columns}
        data={admissions}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No admissions yet. Convert leads to start admissions!"
      />

      {/* Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => { setShowDetailsModal(false); setSelectedAdmission(null); }}
        title={`Admission: ${selectedAdmission?.firstName} ${selectedAdmission?.lastName}`}
        size="lg"
      >
        {selectedAdmission && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Name</p>
                <p className="font-medium">{selectedAdmission.firstName} {selectedAdmission.lastName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-medium">{selectedAdmission.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <p className="font-medium">{selectedAdmission.phone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Course</p>
                <p className="font-medium">{selectedAdmission.courseId?.title || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <Badge variant={getStatusBadgeVariant(selectedAdmission.status)}>
                  {selectedAdmission.status.replace('_', ' ')}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">Progress</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-600 rounded-full"
                      style={{ width: `${selectedAdmission.progress || 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{selectedAdmission.progress || 0}%</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500">Admission Date</p>
                <p>{new Date(selectedAdmission.admissionDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Certificate</p>
                {selectedAdmission.certificateIssued ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="success">✅ Issued</Badge>
                    {selectedAdmission.certificateId?.pdfUrl && (
                      <a
                        href={selectedAdmission.certificateId.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 text-sm hover:underline"
                      >
                        Download
                      </a>
                    )}
                  </div>
                ) : selectedAdmission.status === 'completed' ? (
                  <button
                    onClick={() => handleGenerateCertificate(selectedAdmission._id)}
                    disabled={generatingCertificate === selectedAdmission._id}
                    className="btn-primary text-xs"
                  >
                    {generatingCertificate === selectedAdmission._id ? 'Generating...' : 'Generate Certificate'}
                  </button>
                ) : (
                  <span className="text-xs text-gray-400">Complete course to issue</span>
                )}
              </div>
            </div>
            {selectedAdmission.feedbackGiven && selectedAdmission.feedback && (
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <h4 className="font-medium mb-2">Student Feedback</h4>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-yellow-500">
                      {'★'.repeat(selectedAdmission.feedback.rating || 0)}
                      {'☆'.repeat(5 - (selectedAdmission.feedback.rating || 0))}
                    </span>
                    <span className="text-sm text-gray-500">({selectedAdmission.feedback.rating}/5)</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedAdmission.feedback.review || 'No review provided'}
                  </p>
                </div>
              </div>
            )}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
              <Link
                to={`/partner/learn/${selectedAdmission.courseId?._id}`}
                className="btn-primary text-sm inline-block"
              >
                View Course Progress
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PartnerAdmissions;