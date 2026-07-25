import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { Department } from '../../types/hr';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../../api/hr';

const emptyForm = { name: '', code: '', description: '' };

const DepartmentManagement: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const data = await getDepartments();
      setDepartments(data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load departments');
    }
    setLoading(false);
  };

  useEffect(() => { fetchDepartments(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditing(null); setShowModal(true); };
  const openEdit = (d: Department) => { setForm({ name: d.name, code: d.code || '', description: d.description || '' }); setEditing(d); setShowModal(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateDepartment(editing._id, form);
        toast.success('Department updated');
      } else {
        await createDepartment(form);
        toast.success('Department created');
      }
      setShowModal(false);
      fetchDepartments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save department');
    }
  };

  const handleDelete = async (d: Department) => {
    if (!window.confirm(`Delete department "${d.name}"?`)) return;
    try {
      await deleteDepartment(d._id);
      toast.success('Department deleted');
      fetchDepartments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete department');
    }
  };

  const columns: Column<Department>[] = [
    { header: 'Name', accessor: (d) => d.name },
    { header: 'Code', accessor: (d) => d.code || '—' },
    { header: 'Head', accessor: (d) => d.head ? `${d.head.firstName} ${d.head.lastName}` : '—' },
    { header: 'Employees', accessor: (d) => d.employeeCount },
    { header: 'Status', accessor: (d) => <Badge variant={d.status === 'active' ? 'success' : 'default'}>{d.status}</Badge> },
    {
      header: 'Actions',
      accessor: (d) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(d)} className="text-gray-400 hover:text-blue-600"><Edit size={16} /></button>
          <button onClick={() => handleDelete(d)} className="text-gray-400 hover:text-red-600"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Department Management</h1>
          <p className="text-sm text-gray-500">Organize your workforce into departments</p>
        </div>
        <button onClick={openCreate} className="btn-primary inline-flex items-center gap-2">
          <Plus size={18} /> Add Department
        </button>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Building2 size={18} /> All Departments</h3>
        <DataTable columns={columns} data={departments} loading={loading} emptyMessage="No departments yet. Create one to get started." />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Department' : 'Add Department'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">Name *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="e.g. Engineering" />
          </div>
          <div>
            <label className="label-field">Code</label>
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="input-field" placeholder="e.g. ENG" />
          </div>
          <div>
            <label className="label-field">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" rows={3} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1">{editing ? 'Save Changes' : 'Add Department'}</button>
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DepartmentManagement;
