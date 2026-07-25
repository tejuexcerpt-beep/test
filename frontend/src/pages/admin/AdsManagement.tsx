import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

interface Ad { _id: string; title: string; adType: string; status: string; displayPosition: string; impressions: number; clicks: number; }

const AdsManagement: React.FC = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', adType: 'image', clickUrl: '', displayPosition: 'top', targetPanels: ['all'], status: 'active', startDate: '', endDate: '', priority: 1 });

  const fetchAds = () => api.get('/ads').then(res => { setAds(res.data.data); setLoading(false); });
  useEffect(() => { fetchAds(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/ads', form);
      toast.success('Ad created');
      setShowCreate(false);
      fetchAds();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const columns: Column<Ad>[] = [
    { header: 'Title', accessor: (r) => r.title },
    { header: 'Type', accessor: (r) => <Badge>{r.adType}</Badge> },
    { header: 'Position', accessor: (r) => r.displayPosition },
    { header: 'Status', accessor: (r) => <Badge variant={r.status === 'active' ? 'success' : 'default'}>{r.status}</Badge> },
    { header: 'Impressions', accessor: (r) => r.impressions || 0 },
    { header: 'Clicks', accessor: (r) => r.clicks || 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Ads Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage platform advertisements across all panels</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2"><Plus size={18} /> New Ad</button>
      </div>
      <DataTable columns={columns} data={ads} loading={loading} emptyMessage="No ads created yet." />

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Ad" size="lg">
        <form onSubmit={handleCreate} className="space-y-3">
          <input required placeholder="Ad Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.adType} onChange={(e) => setForm({ ...form, adType: e.target.value })} className="input-field">
              {['image', 'video', 'html_banner', 'text'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={form.displayPosition} onChange={(e) => setForm({ ...form, displayPosition: e.target.value })} className="input-field">
              {['top', 'bottom', 'left_sidebar', 'right_sidebar', 'footer', 'popup', 'sticky_bar'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <input placeholder="Click URL" value={form.clickUrl} onChange={(e) => setForm({ ...form, clickUrl: e.target.value })} className="input-field" />
          <div className="grid grid-cols-2 gap-3">
            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input-field" />
            <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="input-field" />
          </div>
          <button type="submit" className="btn-primary w-full">Create Ad</button>
        </form>
      </Modal>
    </div>
  );
};
export default AdsManagement;
