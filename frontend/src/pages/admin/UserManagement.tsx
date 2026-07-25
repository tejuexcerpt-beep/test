import React, { useEffect, useState } from 'react';
import { UserPlus, Ban, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

interface UserRow { _id: string; firstName: string; lastName: string; email: string; role: string; status: string; createdAt: string; }

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newUser, setNewUser] = useState({ firstName: '', lastName: '', email: '', password: '', role: 'student' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { page, limit: 10, search, role: roleFilter } });
      setUsers(res.data.data);
      setPagination(res.data.pagination);
    } catch { toast.error('Failed to load users'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [page, roleFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/users', newUser);
      toast.success('User created');
      setShowCreate(false);
      fetchUsers();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed to create user'); }
  };

  const handleSuspend = async (id: string) => {
    try {
      await api.put(`/users/${id}/suspend`, { ban: false });
      toast.success('User suspended');
      fetchUsers();
    } catch { toast.error('Failed'); }
  };

  const columns: Column<UserRow>[] = [
    { header: 'Name', accessor: (r) => `${r.firstName} ${r.lastName}` },
    { header: 'Email', accessor: (r) => r.email },
    { header: 'Role', accessor: (r) => <Badge variant="primary">{r.role}</Badge> },
    { header: 'Status', accessor: (r) => <Badge variant={r.status === 'active' ? 'success' : r.status === 'suspended' ? 'danger' : 'warning'}>{r.status}</Badge> },
    { header: 'Joined', accessor: (r) => new Date(r.createdAt).toLocaleDateString() },
    { header: 'Actions', accessor: (r) => (
      <div className="flex gap-1">
        <button onClick={() => handleSuspend(r._id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-red-500" title="Suspend"><Ban size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage all platform users across panels</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2"><UserPlus size={18} /> Add User</button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchUsers()} placeholder="Search by name or email..." className="input-field flex-1 min-w-[240px]" />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field w-auto">
          <option value="">All Roles</option>
          {['super_admin', 'sub_admin', 'student', 'hr', 'telecaller', 'crm', 'partner', 'instructor'].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={users} loading={loading} pagination={pagination} onPageChange={setPage} />

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New User">
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="First Name" value={newUser.firstName} onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })} className="input-field" />
            <input required placeholder="Last Name" value={newUser.lastName} onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })} className="input-field" />
          </div>
          <input required type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="input-field" />
          <input required type="password" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="input-field" />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="input-field">
            {['student', 'sub_admin', 'hr', 'telecaller', 'crm', 'partner', 'instructor'].map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <button type="submit" className="btn-primary w-full">Create User</button>
        </form>
      </Modal>
    </div>
  );
};
export default UserManagement;
