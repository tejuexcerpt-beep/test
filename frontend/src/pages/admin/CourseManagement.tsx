import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Copy, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';

interface CourseRow {
  _id: string; title: string; status: string; category?: { name: string };
  enrollmentCount: number; price: number; pricingType: string; thumbnail?: string;
}

const statusVariant: Record<string, any> = { draft: 'default', review: 'warning', published: 'success', archived: 'danger', scheduled: 'info', hold: 'warning' };

const CourseManagement: React.FC = () => {
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/courses', { params: { page, limit: 10, search, status: statusFilter } });
      setCourses(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, [page, statusFilter]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); fetchCourses(); };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/courses/${id}/status`, { status });
      toast.success(`Course ${status}.`);
      fetchCourses();
    } catch { toast.error('Failed to update status'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course permanently?')) return;
    try {
      await api.delete(`/courses/${id}`);
      toast.success('Course deleted.');
      fetchCourses();
    } catch { toast.error('Failed to delete'); }
  };

  const handleClone = async (id: string) => {
    try {
      await api.post(`/courses/${id}/clone`);
      toast.success('Course cloned.');
      fetchCourses();
    } catch { toast.error('Failed to clone'); }
  };

  const columns: Column<CourseRow>[] = [
    { header: 'Course', accessor: (r) => (
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden flex-shrink-0">
          {r.thumbnail && <img src={r.thumbnail} className="w-full h-full object-cover" />}
        </div>
        <div>
          <p className="font-medium">{r.title}</p>
          <p className="text-xs text-gray-500">{r.category?.name || 'Uncategorized'}</p>
        </div>
      </div>
    )},
    { header: 'Status', accessor: (r) => <Badge variant={statusVariant[r.status]}>{r.status}</Badge> },
    { header: 'Enrolled', accessor: (r) => r.enrollmentCount },
    { header: 'Price', accessor: (r) => r.pricingType === 'free' ? 'Free' : `₹${r.price}` },
    { header: 'Actions', accessor: (r) => (
      <div className="flex items-center gap-1">
        <Link to={`/admin/courses/${r._id}/edit`} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"><Edit size={15} /></Link>
        <button onClick={() => handleClone(r._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"><Copy size={15} /></button>
        <button onClick={() => handleDelete(r._id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-red-500"><Trash2 size={15} /></button>
        {r.status === 'review' && <button onClick={() => updateStatus(r._id, 'published')} className="text-xs px-2 py-1 bg-green-600 text-white rounded ml-1">Publish</button>}
        {r.status === 'draft' && <button onClick={() => updateStatus(r._id, 'review')} className="text-xs px-2 py-1 bg-yellow-600 text-white rounded ml-1">Submit</button>}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Course Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Create, review, and publish semiconductor courses</p>
        </div>
        <Link to="/admin/courses/new" className="btn-primary inline-flex items-center gap-2">
          <Plus size={18} /> New Course
        </Link>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <form onSubmit={handleSearch} className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses..." className="input-field pl-9" />
        </form>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input-field w-auto">
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="review">Review</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <DataTable columns={columns} data={courses} loading={loading} pagination={pagination} onPageChange={setPage} emptyMessage="No courses yet. Create your first course." />
    </div>
  );
};

export default CourseManagement;
