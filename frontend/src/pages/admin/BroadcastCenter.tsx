import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import DataTable, { Column } from '../../components/common/DataTable';
import Badge from '../../components/common/Badge';

interface Announcement { _id: string; title: string; type: string; status: string; sentCount: number; createdAt: string; targetPanels: string[]; }

const BroadcastCenter: React.FC = () => {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', message: '', type: 'announcement', targetPanels: ['all'], channels: ['in_app'], sendNow: true });

  const fetchItems = () => api.get('/announcements').then(res => { setItems(res.data.data); setLoading(false); });
  useEffect(() => { fetchItems(); }, []);

  const togglePanel = (panel: string) => {
    setForm(f => ({ ...f, targetPanels: f.targetPanels.includes(panel) ? f.targetPanels.filter(p => p !== panel) : [...f.targetPanels, panel] }));
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/announcements', form);
      toast.success('Broadcast sent successfully!');
      setForm({ title: '', message: '', type: 'announcement', targetPanels: ['all'], channels: ['in_app'], sendNow: true });
      fetchItems();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed to send'); }
  };

  const columns: Column<Announcement>[] = [
    { header: 'Title', accessor: (r) => r.title },
    { header: 'Type', accessor: (r) => <Badge variant="primary">{r.type}</Badge> },
    { header: 'Target', accessor: (r) => r.targetPanels?.join(', ') },
    { header: 'Status', accessor: (r) => <Badge variant={r.status === 'sent' ? 'success' : 'default'}>{r.status}</Badge> },
    { header: 'Sent To', accessor: (r) => r.sentCount || 0 },
    { header: 'Date', accessor: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Broadcast / Notification Center</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Send announcements, offers, and alerts across all panels</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSend} className="card lg:col-span-1 space-y-3 h-fit">
          <h3 className="font-semibold">Compose Message</h3>
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
          <textarea required placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field" rows={4} />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
            {['announcement', 'offer', 'alert', 'system', 'reminder', 'congratulation'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <div>
            <label className="label-field">Target Panels</label>
            <div className="flex flex-wrap gap-2">
              {['all', 'student', 'hr', 'crm', 'telecaller', 'partner', 'sub_admin'].map(p => (
                <label key={p} className="flex items-center gap-1 text-xs">
                  <input type="checkbox" checked={form.targetPanels.includes(p)} onChange={() => togglePanel(p)} /> {p}
                </label>
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary w-full inline-flex items-center justify-center gap-2"><Send size={16} /> Send Now</button>
        </form>

        <div className="lg:col-span-2">
          <DataTable columns={columns} data={items} loading={loading} emptyMessage="No broadcasts sent yet." />
        </div>
      </div>
    </div>
  );
};
export default BroadcastCenter;
