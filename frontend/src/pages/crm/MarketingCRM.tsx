import {
  Megaphone, Users2, FileText, Plus, Mail, MessageSquare, Send,
  Play, Pause, Loader2, X, Pencil, Trash2, Download,
} from 'lucide-react';
import api from '../../api/axios';
import { useState, useEffect } from 'react';
import { exportToCsv } from '../../utils/exportCsv';

type Tab = 'campaigns' | 'segments' | 'templates';

interface Campaign {
  _id: string;
  name: string;
  type: 'email' | 'sms' | 'social';
  status: 'draft' | 'active' | 'paused' | 'completed';
  sentCount?: number;
  openedCount?: number;
  clickedCount?: number;
  audienceCount?: number;
}
interface Segment {
  _id: string;
  name: string;
  description: string;
  count?: number;
  color: string;
}
interface EmailTemplate {
  _id: string;
  name: string;
  subject: string;
  updatedAt: string;
}

const STATUS_STYLES: Record<string, string> = {
  active:    'bg-emerald-100 text-emerald-700',
  paused:    'bg-amber-100 text-amber-700',
  draft:     'bg-slate-100 text-slate-600',
  completed: 'bg-indigo-100 text-indigo-700',
};
const TYPE_ICON: Record<string, React.ReactNode> = {
  email:  <Mail className="w-4 h-4" />,
  sms:    <MessageSquare className="w-4 h-4" />,
  social: <Send className="w-4 h-4" />,
};

// ── Shared sub-components ─────────────────────────────────────────────────────
function Loading() {
  return (
    <div className="flex items-center justify-center h-48 text-slate-400">
      <Loader2 className="w-5 h-5 animate-spin mr-2" />Loading...
    </div>
  );
}
function ErrorBanner({ message }: { message: string }) {
  return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-sm">{message}</div>;
}
function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
      {icon}{label}
    </button>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function MarketingCRM() {
  const [tab, setTab] = useState<Tab>('campaigns');
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Marketing CRM</h1>
        <p className="text-sm text-slate-500 mt-1">Campaigns, segments, and templates for lead nurturing.</p>
      </div>
      <div className="flex gap-1 border-b border-slate-200">
        <TabButton active={tab === 'campaigns'}  onClick={() => setTab('campaigns')}  icon={<Megaphone className="w-4 h-4" />} label="Campaigns" />
        <TabButton active={tab === 'segments'}   onClick={() => setTab('segments')}   icon={<Users2 className="w-4 h-4" />}   label="Segments" />
        <TabButton active={tab === 'templates'}  onClick={() => setTab('templates')}  icon={<FileText className="w-4 h-4" />} label="Templates" />
      </div>
      {tab === 'campaigns' && <CampaignsTab />}
      {tab === 'segments'  && <SegmentsTab />}
      {tab === 'templates' && <TemplatesTab />}
    </div>
  );
}

// ── Campaigns ─────────────────────────────────────────────────────────────────
function CampaignsTab() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [showForm, setShowForm]   = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // form fields
  const [name, setName]               = useState('');
  const [type, setType]               = useState<Campaign['type']>('email');
  const [subject, setSubject]         = useState('');
  const [senderName, setSenderName]   = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [targetSegment, setTargetSegment] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [budget, setBudget]           = useState('');
  const [formStatus, setFormStatus]   = useState('draft');
  const [description, setDescription] = useState('');

  useEffect(() => {
    api.get('/marketing/campaigns')
      .then((r) => { if (r.data.success) setCampaigns(r.data.data); else throw new Error(r.data.message); })
      .catch((e) => setError(e.response?.data?.message || e.message || 'Failed to load campaigns'))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setEditingId(null); setName(''); setType('email'); setSubject('');
    setSenderName(''); setSenderEmail(''); setTargetSegment('');
    setScheduledDate(''); setBudget(''); setFormStatus('draft'); setDescription('');
    setShowForm(false);
  };

  const toggleStatus = async (c: Campaign) => {
    const next = c.status === 'active' ? 'paused' : 'active';
    const prev = campaigns;
    setCampaigns((cur) => cur.map((x) => x._id === c._id ? { ...x, status: next } : x));
    try { await api.patch(`/marketing/campaigns/${c._id}/status`, { status: next }); }
    catch { setCampaigns(prev); }
  };

  const save = async () => {
    if (!name.trim()) return;
    setSubmitting(true);
    const payload = { name, type, subject, senderName, senderEmail, targetSegment, scheduledDate, budget: Number(budget) || 0, status: formStatus, description };
    try {
      if (editingId) {
        const r = await api.put(`/marketing/campaigns/${editingId}`, payload);
        if (r.data.success) setCampaigns((cur) => cur.map((c) => c._id === editingId ? r.data.data : c));
      } else {
        const r = await api.post('/marketing/campaigns', payload);
        if (r.data.success) setCampaigns((cur) => [r.data.data, ...cur]);
      }
      resetForm();
    } catch (e: any) { setError(e.response?.data?.message || e.message); }
    finally { setSubmitting(false); }
  };

  const edit = (c: Campaign) => { setEditingId(c._id); setName(c.name); setType(c.type); setShowForm(true); };

  const del = async (id: string) => {
    if (!window.confirm('Delete this campaign?')) return;
    try { await api.delete(`/marketing/campaigns/${id}`); setCampaigns((cur) => cur.filter((c) => c._id !== id)); }
    catch { alert('Delete failed'); }
  };

  if (loading) return <Loading />;
  if (error)   return <ErrorBanner message={error} />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <button
          onClick={() => exportToCsv(
            campaigns,
            [
              { label: 'Name',       accessor: (c) => c.name },
              { label: 'Type',       accessor: (c) => c.type },
              { label: 'Status',     accessor: (c) => c.status },
              { label: 'Audience',   accessor: (c) => c.audienceCount ?? 0 },
              { label: 'Sent',       accessor: (c) => c.sentCount ?? 0 },
              { label: 'Opened',     accessor: (c) => c.openedCount ?? 0 },
              { label: 'Clicked',    accessor: (c) => c.clickedCount ?? 0 },
            ],
            `campaigns-${new Date().toISOString().slice(0,10)}`
          )}
          disabled={campaigns.length === 0}
          className="flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2 rounded-xl disabled:opacity-40"
        >
          <Download className="w-4 h-4" />Export CSV
        </button>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4" />New Campaign
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editingId ? 'Edit Campaign' : 'New Campaign'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text"   placeholder="Campaign Name"      value={name}          onChange={(e) => setName(e.target.value)}          className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <select value={type} onChange={(e) => setType(e.target.value as Campaign['type'])} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="social">Social Media</option>
            </select>
            <input type="text"   placeholder="Subject"            value={subject}       onChange={(e) => setSubject(e.target.value)}       className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input type="text"   placeholder="Sender Name"        value={senderName}    onChange={(e) => setSenderName(e.target.value)}    className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input type="email"  placeholder="Sender Email"       value={senderEmail}   onChange={(e) => setSenderEmail(e.target.value)}   className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <select value={targetSegment} onChange={(e) => setTargetSegment(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="">Select Target Segment</option>
              <option value="all">All Customers</option>
              <option value="hot">Hot Leads</option>
              <option value="warm">Warm Leads</option>
              <option value="cold">Cold Leads</option>
            </select>
            <input type="date"   value={scheduledDate}             onChange={(e) => setScheduledDate(e.target.value)}   className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input type="number" placeholder="Budget"              value={budget}        onChange={(e) => setBudget(e.target.value)}        className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <select value={formStatus} onChange={(e) => setFormStatus(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
            <textarea rows={3} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <button onClick={save} disabled={submitting || !name.trim()} className="mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl">
            {submitting ? (editingId ? 'Updating…' : 'Creating…') : (editingId ? 'Update Campaign' : 'Create Campaign')}
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {campaigns.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">No campaigns yet — create one to get started.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs text-slate-500 uppercase tracking-wide">
                <th className="px-5 py-3 font-medium">Campaign</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Audience</th>
                <th className="px-5 py-3 font-medium">Open Rate</th>
                <th className="px-5 py-3 font-medium">Click Rate</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => {
                const sent     = c.sentCount     ?? 0;
                const opened   = c.openedCount   ?? 0;
                const clicked  = c.clickedCount  ?? 0;
                const audience = c.audienceCount ?? 0;
                const openRate  = sent > 0 ? Math.round((opened  / sent) * 100) : 0;
                const clickRate = sent > 0 ? Math.round((clicked / sent) * 100) : 0;
                return (
                  <tr key={c._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">{TYPE_ICON[c.type]}</span>
                        <span className="font-medium text-slate-900">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_STYLES[c.status] ?? 'bg-slate-100 text-slate-600'}`}>{c.status}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{audience.toLocaleString()}</td>
                    <td className="px-5 py-4 text-slate-600">{sent > 0 ? `${openRate}%`  : '—'}</td>
                    <td className="px-5 py-4 text-slate-600">{sent > 0 ? `${clickRate}%` : '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {(c.status === 'active' || c.status === 'paused') && (
                          <button onClick={() => toggleStatus(c)} className="p-2 rounded-lg hover:bg-slate-100">
                            {c.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>
                        )}
                        <button onClick={() => edit(c)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-600"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => del(c._id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Segments ──────────────────────────────────────────────────────────────────
function SegmentsTab() {
  const [segments, setSegments]   = useState<Segment[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [showForm, setShowForm]   = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [segName, setSegName]     = useState('');
  const [segDesc, setSegDesc]     = useState('');
  const [segColor, setSegColor]   = useState('#6366f1');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/marketing/segments')
      .then((r) => { if (r.data.success) setSegments(r.data.data); else throw new Error(r.data.message); })
      .catch((e) => setError(e.response?.data?.message || e.message || 'Failed to load segments'))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => { setEditingId(null); setSegName(''); setSegDesc(''); setSegColor('#6366f1'); setShowForm(false); };

  const save = async () => {
    if (!segName.trim()) return;
    setSubmitting(true);
    try {
      if (editingId) {
        const r = await api.put(`/marketing/segments/${editingId}`, { name: segName, description: segDesc, color: segColor });
        if (r.data.success) setSegments((cur) => cur.map((s) => s._id === editingId ? r.data.data : s));
      } else {
        const r = await api.post('/marketing/segments', { name: segName, description: segDesc, color: segColor });
        if (r.data.success) setSegments((cur) => [r.data.data, ...cur]);
      }
      resetForm();
    } catch (e: any) { setError(e.response?.data?.message || e.message); }
    finally { setSubmitting(false); }
  };

  const del = async (id: string) => {
    if (!window.confirm('Delete this segment?')) return;
    try { await api.delete(`/marketing/segments/${id}`); setSegments((cur) => cur.filter((s) => s._id !== id)); }
    catch { alert('Delete failed'); }
  };

  if (loading) return <Loading />;
  if (error)   return <ErrorBanner message={error} />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <button
          onClick={() => exportToCsv(
            segments,
            [
              { label: 'Name',        accessor: (s) => s.name },
              { label: 'Description', accessor: (s) => s.description },
              { label: 'Contacts',    accessor: (s) => s.count ?? 0 },
              { label: 'Color',       accessor: (s) => s.color },
            ],
            `segments-${new Date().toISOString().slice(0,10)}`
          )}
          disabled={segments.length === 0}
          className="flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2 rounded-xl disabled:opacity-40"
        >
          <Download className="w-4 h-4" />Export CSV
        </button>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4" />New Segment
        </button>
      </div>
      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editingId ? 'Edit Segment' : 'New Segment'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" placeholder="Segment Name" value={segName} onChange={(e) => setSegName(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <div className="flex items-center gap-3">
              <label className="text-sm text-slate-600">Color</label>
              <input type="color" value={segColor} onChange={(e) => setSegColor(e.target.value)} className="w-10 h-9 rounded border border-slate-200 cursor-pointer" />
            </div>
            <textarea rows={3} placeholder="Description" value={segDesc} onChange={(e) => setSegDesc(e.target.value)} className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <button onClick={save} disabled={submitting || !segName.trim()} className="mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl">
            {submitting ? 'Saving…' : editingId ? 'Update Segment' : 'Create Segment'}
          </button>
        </div>
      )}
      {segments.length === 0 ? (
        <div className="p-10 text-center text-slate-400 text-sm">No segments yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {segments.map((s) => (
            <div key={s._id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${s.color}1a` }}>
                  <Users2 className="w-4 h-4" style={{ color: s.color }} />
                </span>
                <div className="flex gap-1">
                  <button onClick={() => { setEditingId(s._id); setSegName(s.name); setSegDesc(s.description); setSegColor(s.color); setShowForm(true); }} className="p-1 rounded-lg hover:bg-slate-100 text-blue-500"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => del(s._id)} className="p-1 rounded-lg hover:bg-slate-100 text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <h3 className="font-semibold text-slate-900 mt-3">{s.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{s.description}</p>
              <p className="text-2xl font-bold text-slate-900 mt-4">{(s.count ?? 0).toLocaleString()}</p>
              <p className="text-xs text-slate-400">contacts</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Templates ─────────────────────────────────────────────────────────────────
function TemplatesTab() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [showForm, setShowForm]   = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tplName, setTplName]     = useState('');
  const [tplSubject, setTplSubject] = useState('');
  const [tplBody, setTplBody]     = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/marketing/templates')
      .then((r) => { if (r.data.success) setTemplates(r.data.data); else throw new Error(r.data.message); })
      .catch((e) => setError(e.response?.data?.message || e.message || 'Failed to load templates'))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setEditingId(null); setTplName(''); setTplSubject(''); setTplBody(''); setShowForm(false);
  };

  const save = async () => {
    if (!tplName.trim() || !tplSubject.trim()) return;
    setSubmitting(true);
    try {
      if (editingId) {
        const r = await api.put(`/marketing/templates/${editingId}`, { name: tplName, subject: tplSubject, body: tplBody });
        if (r.data.success) setTemplates((cur) => cur.map((t) => t._id === editingId ? r.data.data : t));
      } else {
        const r = await api.post('/marketing/templates', { name: tplName, subject: tplSubject, body: tplBody });
        if (r.data.success) setTemplates((cur) => [r.data.data, ...cur]);
      }
      resetForm();
    } catch (e: any) { setError(e.response?.data?.message || e.message); }
    finally { setSubmitting(false); }
  };

  const del = async (id: string) => {
    if (!window.confirm('Delete this template?')) return;
    try { await api.delete(`/marketing/templates/${id}`); setTemplates((cur) => cur.filter((t) => t._id !== id)); }
    catch { alert('Delete failed'); }
  };

  if (loading) return <Loading />;
  if (error)   return <ErrorBanner message={error} />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <button
          onClick={() => exportToCsv(
            templates,
            [
              { label: 'Name',       accessor: (t) => t.name },
              { label: 'Subject',    accessor: (t) => t.subject },
              { label: 'Updated At', accessor: (t) => new Date(t.updatedAt).toLocaleDateString() },
            ],
            `templates-${new Date().toISOString().slice(0,10)}`
          )}
          disabled={templates.length === 0}
          className="flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2 rounded-xl disabled:opacity-40"
        >
          <Download className="w-4 h-4" />Export CSV
        </button>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4" />New Template
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editingId ? 'Edit Template' : 'New Template'}</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text" placeholder="Template Name" value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text" placeholder="Subject Line" value={tplSubject}
              onChange={(e) => setTplSubject(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              rows={5} placeholder="Email / Message Body" value={tplBody}
              onChange={(e) => setTplBody(e.target.value)}
              className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            onClick={save}
            disabled={submitting || !tplName.trim() || !tplSubject.trim()}
            className="mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl"
          >
            {submitting ? 'Saving…' : editingId ? 'Update Template' : 'Create Template'}
          </button>
        </div>
      )}

      {templates.length === 0 ? (
        <div className="p-10 text-center text-slate-400 text-sm">No templates yet.</div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-50">
          {templates.map((t) => (
            <div key={t._id} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50/60 transition-colors">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-medium text-slate-900 text-sm">{t.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{t.subject}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-4">
                <span className="text-xs text-slate-400">
                  Updated {new Date(t.updatedAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => { setEditingId(t._id); setTplName(t.name); setTplSubject(t.subject); setShowForm(true); }}
                  className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => del(t._id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
