import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';

interface Category { _id: string; name: string; description?: string; color?: string; courseCount: number; }

const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1' });

  const fetchCategories = () => api.get('/categories?limit=50').then(res => setCategories(res.data.data));
  useEffect(() => { fetchCategories(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/categories', { ...form, slug: form.name.toLowerCase().replace(/\s+/g, '-') });
      toast.success('Category created');
      setShowCreate(false);
      setForm({ name: '', description: '', color: '#6366f1' });
      fetchCategories();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    try { await api.delete(`/categories/${id}`); toast.success('Deleted'); fetchCategories(); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Category Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Semiconductor course taxonomy</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2"><Plus size={18} /> New Category</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => (
          <div key={c._id} className="card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold" style={{ backgroundColor: c.color || '#6366f1' }}>
                {c.name[0]}
              </div>
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-gray-500">{c.courseCount || 0} courses</p>
              </div>
            </div>
            <button onClick={() => handleDelete(c._id)} className="text-red-500 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"><Trash2 size={15} /></button>
          </div>
        ))}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Category">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Category Name (e.g. RF Design)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="h-10 w-20 rounded border" />
          <button type="submit" className="btn-primary w-full">Create</button>
        </form>
      </Modal>
    </div>
  );
};
export default CategoryManagement;
