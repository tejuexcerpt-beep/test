import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';

const PartnerCourses: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [courseLimit, setCourseLimit] = useState({ canCreateMore: true, remaining: 1, maxCourses: 1, current: 0 });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/partner/courses', { params: { page, limit: 12 } });
      setCourses(res.data.data);
      setPagination(res.data.pagination);
      setCourseLimit({
        canCreateMore: res.data.canCreateMore,
        remaining: res.data.maxCourses - res.data.data.length,
        maxCourses: res.data.maxCourses,
        current: res.data.data.length,
      });
    } catch (err) {
      toast.error('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [page]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course permanently?')) return;
    try {
      await api.delete(`/courses/${id}`);
      toast.success('Course deleted');
      fetchCourses();
    } catch (err) {
      toast.error('Failed to delete course');
    }
  };

  if (loading) return <Loader size={40} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Courses</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Manage your courses ({courseLimit.current}/{courseLimit.maxCourses} used)
          </p>
        </div>
        {/* ============================================
            FIX: Navigate to partner course wizard
            ============================================ */}
        <Link
          to={courseLimit.canCreateMore ? "/partner/courses/new" : "/partner/plan"}
          className={`btn-primary inline-flex items-center gap-2 ${!courseLimit.canCreateMore ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={(e) => {
            if (!courseLimit.canCreateMore) {
              e.preventDefault();
              toast.error('You have reached your course limit. Please upgrade your plan.');
            }
          }}
        >
          <Plus size={18} />
          {courseLimit.canCreateMore ? 'Submit Course' : 'Upgrade Plan'}
        </Link>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => (
          <div key={c._id} className="card hover:shadow-md transition-shadow">
            {c.thumbnail && (
              <img
                src={c.thumbnail}
                className="w-full aspect-video object-cover rounded-lg mb-3"
                alt={c.title}
              />
            )}
            <h3 className="font-semibold mb-1 line-clamp-1">{c.title}</h3>
            <div className="flex items-center justify-between">
              <Badge variant={c.status === 'published' ? 'success' : c.status === 'review' ? 'warning' : 'default'}>
                {c.status}
              </Badge>
              <span className="text-sm font-bold text-primary-600">
                {c.pricingType === 'free' ? 'Free' : `₹${c.price}`}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {c.enrollmentCount || 0} enrolled · ₹{(c.revenue || 0).toLocaleString()} revenue
            </p>
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <Link
                to={`/partner/courses/${c._id}/edit`}
                className="btn-secondary text-xs flex-1 flex items-center justify-center gap-1"
              >
                <Edit size={14} /> Edit
              </Link>
              <button
                onClick={() => handleDelete(c._id)}
                className="btn-secondary text-xs flex-1 flex items-center justify-center gap-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-full text-center text-gray-400 py-10">
            <p>No courses yet.</p>
            <Link to="/partner/courses/new" className="btn-primary inline-block mt-4">
              Create Your First Course
            </Link>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Page {pagination.page} of {pagination.pages}
          </span>
          <div className="flex gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => setPage(p => p - 1)}
              className="btn-secondary text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={pagination.page >= pagination.pages}
              onClick={() => setPage(p => p + 1)}
              className="btn-secondary text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerCourses;