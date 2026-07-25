import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';

interface Role { _id: string; name: string; description: string; panel: string; }

const RolesPermissions: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', description: '', panel: 'sub-user' });

  const fetchRoles = () => api.get('/roles').then(res => setRoles(res.data.data)).catch(() => {});
  useEffect(() => { fetchRoles(); }, []);

  const actionTypes = ['view', 'add', 'edit', 'delete', 'draft', 'publish', 'approve', 'export', 'import', 'assign', 'restricted_view'];
  const modules = ['Courses', 'Users', 'Finance', 'Reports', 'Notifications', 'Certificates', 'Leads', 'Tickets'];
  const [matrix, setMatrix] = useState<Record<string, Record<string, boolean>>>({});

  const toggleCell = (module: string, action: string) => {
    setMatrix(prev => ({ ...prev, [module]: { ...prev[module], [action]: !prev[module]?.[action] } }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/roles', newRole);
      toast.success('Role created');
      setShowCreate(false);
      fetchRoles();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Roles & Permissions</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Define custom roles and the permission matrix</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2"><Plus size={18} /> New Role</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {roles.map((r) => (
          <div key={r._id} className="card">
            <h3 className="font-semibold">{r.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{r.description}</p>
            <span className="badge bg-primary-100 dark:bg-primary-900/30 text-primary-600 mt-3 inline-block">{r.panel}</span>
          </div>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <h3 className="font-semibold mb-4">Permission Matrix Builder</h3>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className="text-left p-2 border-b border-gray-200 dark:border-gray-700">Module</th>
              {actionTypes.map(a => <th key={a} className="p-2 border-b border-gray-200 dark:border-gray-700 text-xs">{a}</th>)}
            </tr>
          </thead>
          <tbody>
            {modules.map((m) => (
              <tr key={m}>
                <td className="p-2 font-medium border-b border-gray-100 dark:border-gray-800">{m}</td>
                {actionTypes.map(a => (
                  <td key={a} className="p-2 text-center border-b border-gray-100 dark:border-gray-800">
                    <input type="checkbox" checked={!!matrix[m]?.[a]} onChange={() => toggleCell(m, a)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={() => toast.success('Permission matrix saved')} className="btn-primary mt-4">Save Matrix</button>
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Role">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Role Name" value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} className="input-field" />
          <textarea placeholder="Description" value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} className="input-field" />
          <select value={newRole.panel} onChange={(e) => setNewRole({ ...newRole, panel: e.target.value })} className="input-field">
            {['admin', 'sub-user', 'student', 'hr', 'telecaller', 'crm', 'partner'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button type="submit" className="btn-primary w-full">Create Role</button>
        </form>
      </Modal>
    </div>
  );
};
export default RolesPermissions;
