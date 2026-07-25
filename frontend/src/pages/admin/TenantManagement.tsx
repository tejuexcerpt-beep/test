import React, { useEffect, useState } from 'react';
import { Plus, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';

interface Tenant { _id: string; name: string; subdomain: string; plan: string; status: string; licenseUsed: number; licenseCount: number; }

const TenantManagement: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', subdomain: '', plan: 'basic' });

  const fetchTenants = () => api.get('/tenants').then(res => setTenants(res.data.data));
  useEffect(() => { fetchTenants(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api.post('/tenants', form); toast.success('Tenant created'); setShowCreate(false); fetchTenants(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Multi-Tenant Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage institutes / branches on the platform</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2"><Plus size={18} /> New Tenant</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tenants.map((t) => (
          <div key={t._id} className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600"><Building2 size={20} /></div>
              <div>
                <p className="font-medium">{t.name}</p>
                <p className="text-xs text-gray-500">{t.subdomain}.smartsimulator.com</p>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <Badge variant="primary">{t.plan}</Badge>
              <Badge variant={t.status === 'active' ? 'success' : 'danger'}>{t.status}</Badge>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Tenant">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Institute Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          <input required placeholder="Subdomain (e.g. acme)" value={form.subdomain} onChange={(e) => setForm({ ...form, subdomain: e.target.value })} className="input-field" />
          <select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })} className="input-field">
            {['basic', 'professional', 'enterprise'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button type="submit" className="btn-primary w-full">Create Tenant</button>
        </form>
      </Modal>
    </div>
  );
};
export default TenantManagement;
