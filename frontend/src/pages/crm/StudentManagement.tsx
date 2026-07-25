import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  Eye,
  Download,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Award,
  DollarSign,
  BarChart3,
  ChevronDown,
  ChevronUp,
  UserPlus,
  Filter
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';

interface Student {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  createdAt: string;
  hasPurchasedCourse: boolean;
  enrollmentCount: number;
  completedCount: number;
  totalSpent: number;
  purchaseCount: number;
  referredBy?: { firstName: string; lastName: string; email: string };
  telecallerAssignment?: {
    assignedTo?: { firstName: string; lastName: string };
    callStatus: string;
    temperature: string;
    callCount: number;
  };
}

interface StudentStats {
  total: number;
  purchased: number;
  notPurchased: number;
  active: number;
  suspended: number;
  newThisWeek: number;
  activeLearners: number;
  conversionRate: number;
}

interface StudentCourse {
  _id: string;
  courseId: {
    _id: string;
    title: string;
    thumbnail: string;
    price: number;
    pricingType: string;
  };
  paymentId?: {
    amount: number;
    status: string;
    invoiceNumber: string;
    paidAt: string;
  };
  status: string;
  progress: number;
  enrolledAt: string;
  completedAt?: string;
}

const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [hasPurchased, setHasPurchased] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentCourses, setStudentCourses] = useState<StudentCourse[]>([]);
  const [showCoursesModal, setShowCoursesModal] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [expandedFilters, setExpandedFilters] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactForm, setContactForm] = useState({
    subject: '',
    message: '',
    type: 'email'
  });
  const [sendingContact, setSendingContact] = useState(false);

  // Fetch students
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 20,
        search,
      };
      if (hasPurchased) params.hasPurchased = hasPurchased;
      if (statusFilter) params.status = statusFilter;
      if (sortField) params.sort = `${sortOrder === 'desc' ? '-' : ''}${sortField}`;

      const res = await api.get('/users/students', { params });
      setStudents(res.data.data);
      setPagination(res.data.pagination);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const res = await api.get('/users/students/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchStats();
  }, [page, search, hasPurchased, statusFilter, sortField, sortOrder]);

  // View student courses
  const viewStudentCourses = async (student: Student) => {
    setSelectedStudent(student);
    setShowCoursesModal(true);
    setLoadingCourses(true);
    try {
      const res = await api.get(`/users/${student._id}/courses`);
      setStudentCourses(res.data.data.enrollments || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load courses');
    } finally {
      setLoadingCourses(false);
    }
  };

  // Handle contact student
  const handleContactStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    
    setSendingContact(true);
    try {
      await api.post('/notifications', {
        userId: selectedStudent._id,
        title: contactForm.subject,
        message: contactForm.message,
        type: 'info'
      });
      toast.success('Message sent successfully!');
      setShowContactModal(false);
      setContactForm({ subject: '', message: '', type: 'email' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSendingContact(false);
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Status', 'Has Purchased', 'Courses Enrolled', 'Courses Completed', 'Total Spent', 'Joined Date'];
    const rows = students.map(s => [
      `${s.firstName} ${s.lastName}`,
      s.email,
      s.phone || '—',
      s.status,
      s.hasPurchasedCourse ? 'Yes' : 'No',
      s.enrollmentCount,
      s.completedCount,
      s.totalSpent > 0 ? `₹${s.totalSpent.toFixed(2)}` : '—',
      new Date(s.createdAt).toLocaleDateString(),
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export started!');
  };

  // Columns for DataTable
  const columns: Column<Student>[] = [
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
      header: 'Phone',
      accessor: (row) => row.phone || <span className="text-gray-400 text-xs">—</span>,
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge variant={row.status === 'active' ? 'success' : row.status === 'suspended' ? 'danger' : 'warning'}>
          {row.status}
        </Badge>
      ),
    },
    {
      header: 'Purchase',
      accessor: (row) => (
        <Badge variant={row.hasPurchasedCourse ? 'success' : 'default'}>
          {row.hasPurchasedCourse ? (
            <span className="flex items-center gap-1">
              <CheckCircle size={12} /> Purchased
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <XCircle size={12} /> Not Purchased
            </span>
          )}
        </Badge>
      ),
    },
    {
      header: 'Courses',
      accessor: (row) => (
        <div className="text-center">
          <p className="font-semibold">{row.enrollmentCount || 0}</p>
          <p className="text-xs text-gray-500">{row.completedCount || 0} completed</p>
        </div>
      ),
    },
    {
      header: 'Total Spent',
      accessor: (row) => (
        row.totalSpent > 0 ? (
          <span className="font-semibold text-primary-600">₹{row.totalSpent.toFixed(2)}</span>
        ) : (
          <span className="text-gray-400 text-xs">—</span>
        )
      ),
    },
    {
      header: 'Joined',
      accessor: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => viewStudentCourses(row)}
            className="btn-secondary text-xs px-2 py-1.5 flex items-center gap-1"
            title="View Courses"
          >
            <Eye size={14} />
          </button>
          {/* <button
            onClick={() => { setSelectedStudent(row); setShowContactModal(true); }}
            className="btn-primary text-xs px-2 py-1.5 flex items-center gap-1"
            title="Contact Student"
          >
            <Mail size={14} />
          </button> */}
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
            <Users size={24} className="text-primary-600" />
            Student Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            View and manage all registered students with their purchase history
          </p>
        </div>
        <button onClick={exportToCSV} className="btn-secondary inline-flex items-center gap-2">
          <Download size={18} /> Export CSV
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          <StatCard label="Total Students" value={stats.total} icon={Users} />
          <StatCard
            label="Purchased"
            value={stats.purchased}
            icon={CheckCircle}
            color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
          />
          <StatCard
            label="Not Purchased"
            value={stats.notPurchased}
            icon={XCircle}
            color="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
          />
          <StatCard
            label="Conversion Rate"
            value={`${stats.conversionRate}%`}
            icon={TrendingUp}
            color="bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400"
          />
          <StatCard
            label="New This Week"
            value={stats.newThisWeek}
            icon={UserPlus}
            color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
          />
          <StatCard
            label="Active Learners"
            value={stats.activeLearners}
            icon={BarChart3}
            color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
          />
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <button
          onClick={() => setExpandedFilters(!expandedFilters)}
          className="flex items-center justify-between w-full text-left font-medium"
        >
          <span className="flex items-center gap-2">
            <Filter size={18} /> Filters & Search
          </span>
          {expandedFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        <div className={`mt-4 space-y-3 ${expandedFilters ? 'block' : 'hidden'}`}>
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or phone..."
                className="input-field pl-9"
              />
            </div>
            <select
              value={hasPurchased}
              onChange={(e) => setHasPurchased(e.target.value)}
              className="input-field w-auto min-w-[150px]"
            >
              <option value="">All Students</option>
              <option value="true">Has Purchased</option>
              <option value="false">Not Purchased</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-auto min-w-[120px]"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>Sort by:</span>
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value)}
              className="bg-transparent border-none text-sm focus:ring-0"
            >
              <option value="createdAt">Joined Date</option>
              <option value="firstName">Name</option>
              <option value="enrollmentCount">Courses Enrolled</option>
              <option value="totalSpent">Total Spent</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="text-primary-600"
            >
              {sortOrder === 'desc' ? '↓ Descending' : '↑ Ascending'}
            </button>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <DataTable
        columns={columns}
        data={students}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No students found. Try adjusting your filters."
      />

      {/* Courses Modal */}
      <Modal
        isOpen={showCoursesModal}
        onClose={() => {
          setShowCoursesModal(false);
          setSelectedStudent(null);
          setStudentCourses([]);
        }}
        title={`Course Details: ${selectedStudent?.firstName} ${selectedStudent?.lastName}`}
        size="lg"
      >
        {loadingCourses ? (
          <Loader size={40} />
        ) : studentCourses.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Award size={48} className="mx-auto mb-4 opacity-30" />
            <p>This student hasn't enrolled in any courses yet.</p>
            {!selectedStudent?.hasPurchasedCourse && (
              <p className="text-sm mt-1 text-orange-500">
                ⚠️ This student has not made any purchase.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Student Summary */}
            {selectedStudent && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500">Total Courses</p>
                  <p className="font-semibold">{studentCourses.length}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Completed</p>
                  <p className="font-semibold text-green-600">
                    {studentCourses.filter(c => c.status === 'completed').length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">In Progress</p>
                  <p className="font-semibold text-primary-600">
                    {studentCourses.filter(c => c.status === 'active').length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Total Spent</p>
                  <p className="font-semibold text-primary-600">
                    ₹{studentCourses.reduce((sum, c) => sum + (c.paymentId?.amount || 0), 0).toFixed(2)}
                  </p>
                </div>
              </div>
            )}

            {/* Course List */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {studentCourses.map((enrollment) => (
                <div
                  key={enrollment._id}
                  className="flex items-center gap-4 p-3 border border-gray-100 dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden flex-shrink-0">
                    {enrollment.courseId?.thumbnail ? (
                      <img
                        src={enrollment.courseId.thumbnail}
                        className="w-full h-full object-cover"
                        alt={enrollment.courseId.title}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Award size={24} />
                      </div>
                    )}
                  </div>

                  {/* Course Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm truncate">
                        {enrollment.courseId?.title || 'Unknown Course'}
                      </p>
                      <Badge variant={
                        enrollment.status === 'completed' ? 'success' :
                        enrollment.status === 'active' ? 'info' : 'default'
                      }>
                        {enrollment.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                      </span>
                      {enrollment.completedAt && (
                        <span className="flex items-center gap-1 text-green-600">
                          <CheckCircle size={12} />
                          Completed: {new Date(enrollment.completedAt).toLocaleDateString()}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        Progress: {enrollment.progress || 0}%
                      </span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="text-right flex-shrink-0">
                    {enrollment.paymentId ? (
                      <>
                        <p className="font-semibold text-primary-600">
                          ₹{enrollment.paymentId.amount.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-400">
                          {enrollment.paymentId.invoiceNumber}
                        </p>
                      </>
                    ) : (
                      <Badge variant="success">Free</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Contact Student Modal */}
      <Modal
        isOpen={showContactModal}
        onClose={() => {
          setShowContactModal(false);
          setSelectedStudent(null);
          setContactForm({ subject: '', message: '', type: 'email' });
        }}
        title={`Contact: ${selectedStudent?.firstName} ${selectedStudent?.lastName}`}
        size="md"
      >
        <form onSubmit={handleContactStudent} className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold">
              {selectedStudent?.firstName?.[0]}{selectedStudent?.lastName?.[0]}
            </div>
            <div>
              <p className="font-medium">{selectedStudent?.firstName} {selectedStudent?.lastName}</p>
              <p className="text-sm text-gray-500">{selectedStudent?.email}</p>
            </div>
          </div>

          <div>
            <label className="label-field">Subject</label>
            <input
              required
              value={contactForm.subject}
              onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
              className="input-field"
              placeholder="Enter subject"
            />
          </div>

          <div>
            <label className="label-field">Message</label>
            <textarea
              required
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              className="input-field"
              rows={5}
              placeholder="Write your message here..."
            />
          </div>

          <button
            type="submit"
            disabled={sendingContact}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {sendingContact ? (
              <>
                <Loader size={16} />
                Sending...
              </>
            ) : (
              <>
                <Mail size={16} />
                Send Message
              </>
            )}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default StudentManagement;