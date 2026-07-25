import { useState, useEffect } from 'react';
import {
  CheckSquare, Activity, StickyNote, FileText,
  CalendarClock, MapPin, Map, Plus, X, Pencil,
  Trash2, Loader2, CheckCircle2, Clock, AlertCircle,
  Phone, Mail, MessageSquare, Eye, Pin,
} from 'lucide-react';
import api from '../../api/axios';

// ── Types ─────────────────────────────────────────────────────────────────────
type Tab = 'tasks' | 'activities' | 'notes' | 'docs' | 'follow-ups' | 'visits' | 'routes';

interface Task { _id: string; title: string; description?: string; status: string; priority: string; dueDate?: string; }
interface ActivityItem { _id: string; type: string; title: string; description?: string; outcome?: string; status: string; scheduledAt?: string; contactName?: string; duration?: number; }
interface NoteItem { _id: string; title?: string; content: string; color: string; isPinned: boolean; tags?: string[]; updatedAt: string; }
interface DocItem { _id: string; name: string; description?: string; category: string; fileType?: string; fileSize?: number; createdAt: string; }
interface FollowUpItem { _id: string; title: string; notes?: string; followUpDate: string; status: string; channel: string; contactName?: string; contactPhone?: string; }
interface VisitItem { _id: string; title: string; address?: string; city?: string; purpose?: string; outcome?: string; visitDate: string; status: string; contactName?: string; }
interface RouteItem { _id: string; title: string; date: string; status: string; startLocation?: string; stops?: { order: number; address: string; contactName?: string; contactPhone?: string; status?: string }[]; notes?: string; }
interface Summary { tasks: { total: number; pending: number; overdue: number }; activities: { total: number; today: number }; notes: { total: number; pinned: number }; docs: { total: number }; followUps: { pending: number; today: number }; visits: { total: number; completed: number }; routes: { total: number }; }

// ── Style helpers ─────────────────────────────────────────────────────────────
const PRIORITY_STYLE: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600', medium: 'bg-blue-100 text-blue-700',
  high: 'bg-amber-100 text-amber-700', urgent: 'bg-red-100 text-red-700',
};
const STATUS_STYLE: Record<string, string> = {
  todo: 'bg-slate-100 text-slate-600', in_progress: 'bg-blue-100 text-blue-700',
  done: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-red-100 text-red-600',
  completed: 'bg-emerald-100 text-emerald-700', scheduled: 'bg-indigo-100 text-indigo-700',
  missed: 'bg-red-100 text-red-600', pending: 'bg-amber-100 text-amber-700',
  planned: 'bg-indigo-100 text-indigo-700', rescheduled: 'bg-violet-100 text-violet-700',
  in_progress2: 'bg-blue-100 text-blue-700',
};
const CHANNEL_ICON: Record<string, React.ReactNode> = {
  call: <Phone className="w-3.5 h-3.5" />, email: <Mail className="w-3.5 h-3.5" />,
  whatsapp: <MessageSquare className="w-3.5 h-3.5" />, sms: <MessageSquare className="w-3.5 h-3.5" />,
  visit: <MapPin className="w-3.5 h-3.5" />,
};
const NOTE_COLORS = ['#fef9c3','#dcfce7','#dbeafe','#fce7f3','#ede9fe','#ffedd5'];

// ── Shared ────────────────────────────────────────────────────────────────────
function Loading() { return <div className="flex items-center justify-center h-48 text-slate-400"><Loader2 className="w-5 h-5 animate-spin mr-2" />Loading…</div>; }
function Empty({ msg }: { msg: string }) { return <div className="p-10 text-center text-slate-400 text-sm">{msg}</div>; }
function Err({ msg }: { msg: string }) { return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-sm">{msg}</div>; }

function TabBtn({ active, onClick, icon, label, badge }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; badge?: number }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
      {icon}{label}
      {badge ? <span className="ml-0.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{badge}</span> : null}
    </button>
  );
}

function SummaryCard({ label, value, sub, icon, color, bg }: { label: string; value: number | string; sub?: string; icon: React.ReactNode; color: string; bg: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg} ${color}`}>{icon}</div>
        <span className="text-2xl font-bold text-slate-900">{value}</span>
      </div>
      <p className="text-sm font-medium text-slate-700 mt-3">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

// ── Generic hook for CRUD endpoints ──────────────────────────────────────────
function useResource<T>(endpoint: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.get(`/productivity/${endpoint}`)
      .then(r => { if (r.data.success) setItems(r.data.data); else throw new Error(r.data.message); })
      .catch(e => setError(e.response?.data?.message || e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [endpoint]);

  const create = async (body: Partial<T>) => {
    const r = await api.post(`/productivity/${endpoint}`, body);
    if (r.data.success) setItems(cur => [r.data.data, ...cur]);
    return r.data.data;
  };

  const update = async (id: string, body: Partial<T>) => {
    const r = await api.put(`/productivity/${endpoint}/${id}`, body);
    if (r.data.success) setItems(cur => cur.map((x: any) => x._id === id ? r.data.data : x));
  };

  const remove = async (id: string) => {
    await api.delete(`/productivity/${endpoint}/${id}`);
    setItems(cur => cur.filter((x: any) => x._id !== id));
  };

  return { items, loading, error, create, update, remove, reload: load };
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Productivity() {
  const [tab, setTab] = useState<Tab>('tasks');
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    api.get('/productivity/summary')
      .then(r => { if (r.data.success) setSummary(r.data.data); })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Productivity</h1>
        <p className="text-sm text-slate-500 mt-1">Tasks, activities, notes, documents, follow-ups, visits and route plans — all in one place.</p>
      </div>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          <SummaryCard label="Tasks"      value={summary.tasks.total}      sub={`${summary.tasks.pending} pending`}          icon={<CheckSquare className="w-5 h-5" />}  color="text-indigo-600"  bg="bg-indigo-100" />
          <SummaryCard label="Activities" value={summary.activities.total}  sub={`${summary.activities.today} today`}         icon={<Activity className="w-5 h-5" />}     color="text-violet-600"  bg="bg-violet-100" />
          <SummaryCard label="Notes"      value={summary.notes.total}       sub={`${summary.notes.pinned} pinned`}            icon={<StickyNote className="w-5 h-5" />}    color="text-amber-600"   bg="bg-amber-100" />
          <SummaryCard label="Documents"  value={summary.docs.total}        sub="uploaded"                                    icon={<FileText className="w-5 h-5" />}      color="text-emerald-600" bg="bg-emerald-100" />
          <SummaryCard label="Follow-Ups" value={summary.followUps.pending} sub={`${summary.followUps.today} due today`}      icon={<CalendarClock className="w-5 h-5" />} color="text-rose-600"    bg="bg-rose-100" />
          <SummaryCard label="Visits"     value={summary.visits.total}      sub={`${summary.visits.completed} completed`}     icon={<MapPin className="w-5 h-5" />}        color="text-teal-600"    bg="bg-teal-100" />
          <SummaryCard label="Routes"     value={summary.routes.total}      sub="planned"                                     icon={<Map className="w-5 h-5" />}           color="text-sky-600"     bg="bg-sky-100" />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200 overflow-x-auto">
        <TabBtn active={tab==='tasks'}      onClick={()=>setTab('tasks')}      icon={<CheckSquare className="w-4 h-4"/>}    label="Tasks"       badge={summary?.tasks.overdue || undefined} />
        <TabBtn active={tab==='activities'} onClick={()=>setTab('activities')} icon={<Activity className="w-4 h-4"/>}      label="Activities" />
        <TabBtn active={tab==='notes'}      onClick={()=>setTab('notes')}      icon={<StickyNote className="w-4 h-4"/>}    label="Notes" />
        <TabBtn active={tab==='docs'}       onClick={()=>setTab('docs')}       icon={<FileText className="w-4 h-4"/>}      label="Documents" />
        <TabBtn active={tab==='follow-ups'} onClick={()=>setTab('follow-ups')} icon={<CalendarClock className="w-4 h-4"/>} label="Follow Ups"  badge={summary?.followUps.today || undefined} />
        <TabBtn active={tab==='visits'}     onClick={()=>setTab('visits')}     icon={<MapPin className="w-4 h-4"/>}        label="Visit Tracking" />
        <TabBtn active={tab==='routes'}     onClick={()=>setTab('routes')}     icon={<Map className="w-4 h-4"/>}           label="Route Planner" />
      </div>

      {tab === 'tasks'      && <TasksTab />}
      {tab === 'activities' && <ActivitiesTab />}
      {tab === 'notes'      && <NotesTab />}
      {tab === 'docs'       && <DocsTab />}
      {tab === 'follow-ups' && <FollowUpsTab />}
      {tab === 'visits'     && <VisitsTab />}
      {tab === 'routes'     && <RoutesTab />}
    </div>
  );
}

// ── Tasks Tab ─────────────────────────────────────────────────────────────────
function TasksTab() {
  const { items, loading, error, create, update, remove } = useResource<Task>('tasks');
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  const reset = () => { setEditId(null); setTitle(''); setDesc(''); setPriority('medium'); setDueDate(''); setShow(false); };

  const save = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const body = { title, description: desc, priority, dueDate: dueDate || undefined };
      if (editId) await update(editId, body); else await create(body);
      reset();
    } finally { setSaving(false); }
  };

  const openEdit = (t: Task) => { setEditId(t._id); setTitle(t.title); setDesc(t.description || ''); setPriority(t.priority); setDueDate(t.dueDate ? t.dueDate.slice(0,10) : ''); setShow(true); };
  const toggleDone = (t: Task) => update(t._id, { status: t.status === 'done' ? 'todo' : 'done' });

  const filtered = filterStatus ? items.filter(t => t.status === filterStatus) : items;

  if (loading) return <Loading />;
  if (error)   return <Err msg={error} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          {['', 'todo', 'in_progress', 'done'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 text-xs rounded-full font-medium capitalize transition-colors ${filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {s === '' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>
        <button onClick={() => setShow(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4" />New Task
        </button>
      </div>

      {show && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editId ? 'Edit Task' : 'New Task'}</h3>
            <button onClick={reset}><X className="w-4 h-4 text-slate-400" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Task title" value={title} onChange={e => setTitle(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2" />
            <textarea rows={2} placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2" />
            <select value={priority} onChange={e => setPriority(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
            </select>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <button onClick={save} disabled={saving || !title.trim()} className="mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl">
            {saving ? 'Saving…' : editId ? 'Update' : 'Create Task'}
          </button>
        </div>
      )}

      {filtered.length === 0 ? <Empty msg="No tasks found." /> : (
        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-50">
          {filtered.map(t => (
            <div key={t._id} className="flex items-start gap-3 px-5 py-4 hover:bg-slate-50/60">
              <button onClick={() => toggleDone(t)} className="mt-0.5 shrink-0">
                {t.status === 'done'
                  ? <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  : <div className="w-5 h-5 rounded-full border-2 border-slate-300" />}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${t.status === 'done' ? 'line-through text-slate-400' : 'text-slate-900'}`}>{t.title}</p>
                {t.description && <p className="text-xs text-slate-500 mt-0.5 truncate">{t.description}</p>}
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[t.status]}`}>{t.status.replace('_', ' ')}</span>
                  {t.dueDate && (
                    <span className={`flex items-center gap-1 text-xs ${new Date(t.dueDate) < new Date() && t.status !== 'done' ? 'text-red-600' : 'text-slate-400'}`}>
                      <Clock className="w-3 h-3" />{new Date(t.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Pencil className="w-3.5 h-3.5" /></button>
                <button onClick={() => { if(window.confirm('Delete?')) remove(t._id); }} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Activities Tab ────────────────────────────────────────────────────────────
function ActivitiesTab() {
  const { items, loading, error, create, update, remove } = useResource<ActivityItem>('activities');
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('call');
  const [desc, setDesc] = useState('');
  const [outcome, setOutcome] = useState('');
  const [contactName, setContactName] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [duration, setDuration] = useState('');
  const [saving, setSaving] = useState(false);

  const reset = () => { setEditId(null); setTitle(''); setType('call'); setDesc(''); setOutcome(''); setContactName(''); setScheduledAt(''); setDuration(''); setShow(false); };

  const save = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const body = { title, type, description: desc, outcome, contactName, scheduledAt: scheduledAt || undefined, duration: Number(duration) || 0 };
      if (editId) await update(editId, body); else await create(body);
      reset();
    } finally { setSaving(false); }
  };

  const openEdit = (a: ActivityItem) => { setEditId(a._id); setTitle(a.title); setType(a.type); setDesc(a.description||''); setOutcome(a.outcome||''); setContactName(a.contactName||''); setScheduledAt(a.scheduledAt?a.scheduledAt.slice(0,16):''); setDuration(String(a.duration||'')); setShow(true); };
  const markDone = (a: ActivityItem) => update(a._id, { status: a.status === 'completed' ? 'scheduled' : 'completed' });

  const TYPE_COLORS: Record<string,string> = { call:'bg-blue-100 text-blue-700', email:'bg-indigo-100 text-indigo-700', meeting:'bg-violet-100 text-violet-700', whatsapp:'bg-emerald-100 text-emerald-700', sms:'bg-sky-100 text-sky-700', demo:'bg-amber-100 text-amber-700', visit:'bg-teal-100 text-teal-700', other:'bg-slate-100 text-slate-600' };

  if (loading) return <Loading />;
  if (error)   return <Err msg={error} />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShow(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4" />Log Activity
        </button>
      </div>

      {show && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editId ? 'Edit Activity' : 'Log Activity'}</h3>
            <button onClick={reset}><X className="w-4 h-4 text-slate-400" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Activity title" value={title} onChange={e=>setTitle(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2" />
            <select value={type} onChange={e=>setType(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
              {['call','email','meeting','whatsapp','sms','demo','visit','other'].map(t=><option key={t} value={t} className="capitalize">{t}</option>)}
            </select>
            <input placeholder="Contact Name" value={contactName} onChange={e=>setContactName(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input type="datetime-local" value={scheduledAt} onChange={e=>setScheduledAt(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input type="number" placeholder="Duration (mins)" value={duration} onChange={e=>setDuration(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <textarea rows={2} placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2" />
            <textarea rows={2} placeholder="Outcome" value={outcome} onChange={e=>setOutcome(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2" />
          </div>
          <button onClick={save} disabled={saving||!title.trim()} className="mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl">
            {saving ? 'Saving…' : editId ? 'Update' : 'Log Activity'}
          </button>
        </div>
      )}

      {items.length === 0 ? <Empty msg="No activities logged yet." /> : (
        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-50">
          {items.map(a => (
            <div key={a._id} className="flex items-start gap-3 px-5 py-4 hover:bg-slate-50/60">
              <button onClick={()=>markDone(a)} className="mt-0.5 shrink-0">
                {a.status==='completed' ? <CheckCircle2 className="w-5 h-5 text-emerald-500"/> : <Clock className="w-5 h-5 text-slate-300"/>}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className={`text-sm font-medium ${a.status==='completed'?'line-through text-slate-400':'text-slate-900'}`}>{a.title}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${TYPE_COLORS[a.type]}`}>{a.type}</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[a.status]}`}>{a.status}</span>
                </div>
                {a.contactName && <p className="text-xs text-slate-500 mt-0.5">Contact: {a.contactName}</p>}
                {a.outcome && <p className="text-xs text-slate-500 mt-0.5 italic">"{a.outcome}"</p>}
                {a.scheduledAt && <p className="text-xs text-slate-400 mt-0.5">{new Date(a.scheduledAt).toLocaleString()}{a.duration?` · ${a.duration} min`:''}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={()=>openEdit(a)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Pencil className="w-3.5 h-3.5"/></button>
                <button onClick={()=>{if(window.confirm('Delete?'))remove(a._id);}} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-3.5 h-3.5"/></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Notes Tab ─────────────────────────────────────────────────────────────────
function NotesTab() {
  const { items, loading, error, create, update, remove } = useResource<NoteItem>('notes');
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState(NOTE_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const reset = () => { setEditId(null); setTitle(''); setContent(''); setColor(NOTE_COLORS[0]); setShow(false); };

  const save = async () => {
    if (!content.trim()) return;
    setSaving(true);
    try {
      const body = { title, content, color };
      if (editId) await update(editId, body); else await create(body);
      reset();
    } finally { setSaving(false); }
  };

  const openEdit = (n: NoteItem) => { setEditId(n._id); setTitle(n.title||''); setContent(n.content); setColor(n.color); setShow(true); };
  const togglePin = (n: NoteItem) => update(n._id, { isPinned: !n.isPinned });

  const pinned = items.filter(n => n.isPinned);
  const others = items.filter(n => !n.isPinned);

  if (loading) return <Loading />;
  if (error)   return <Err msg={error} />;

  const NoteCard = ({ n }: { n: NoteItem }) => (
    <div className="rounded-2xl border border-slate-200 p-4 relative group" style={{ backgroundColor: n.color }}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="font-semibold text-slate-800 text-sm truncate">{n.title || 'Untitled'}</p>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button onClick={()=>togglePin(n)} className={`p-1 rounded ${n.isPinned?'text-indigo-600':'text-slate-400 hover:text-indigo-500'}`}><Pin className="w-3.5 h-3.5"/></button>
          <button onClick={()=>openEdit(n)} className="p-1 text-slate-400 hover:text-blue-500"><Pencil className="w-3.5 h-3.5"/></button>
          <button onClick={()=>{if(window.confirm('Delete?'))remove(n._id);}} className="p-1 text-slate-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5"/></button>
        </div>
      </div>
      <p className="text-sm text-slate-700 whitespace-pre-wrap line-clamp-4">{n.content}</p>
      <p className="text-xs text-slate-400 mt-3">{new Date(n.updatedAt).toLocaleDateString()}</p>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button onClick={()=>setShow(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4"/>New Note
        </button>
      </div>

      {show && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editId?'Edit Note':'New Note'}</h3>
            <button onClick={reset}><X className="w-4 h-4 text-slate-400"/></button>
          </div>
          <div className="space-y-3">
            <input placeholder="Title (optional)" value={title} onChange={e=>setTitle(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <textarea rows={4} placeholder="Write your note…" value={content} onChange={e=>setContent(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Color:</span>
              {NOTE_COLORS.map(c=>(
                <button key={c} onClick={()=>setColor(c)} className={`w-6 h-6 rounded-full border-2 transition-transform ${color===c?'border-indigo-600 scale-125':'border-transparent'}`} style={{backgroundColor:c}}/>
              ))}
            </div>
          </div>
          <button onClick={save} disabled={saving||!content.trim()} className="mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl">
            {saving?'Saving…':editId?'Update':'Create Note'}
          </button>
        </div>
      )}

      {items.length === 0 ? <Empty msg="No notes yet — create your first sticky note."/> : (
        <>
          {pinned.length > 0 && (
            <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-1"><Pin className="w-3 h-3"/>Pinned</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{pinned.map(n=><NoteCard key={n._id} n={n}/>)}</div></div>
          )}
          {others.length > 0 && (
            <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Notes</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{others.map(n=><NoteCard key={n._id} n={n}/>)}</div></div>
          )}
        </>
      )}
    </div>
  );
}

// ── Documents Tab ─────────────────────────────────────────────────────────────
function DocsTab() {
  const { items, loading, error, create, update, remove } = useResource<DocItem>('docs');
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('other');
  const [fileType, setFileType] = useState('');
  const [saving, setSaving] = useState(false);

  const reset = () => { setEditId(null); setName(''); setDesc(''); setCategory('other'); setFileType(''); setShow(false); };
  const save = async () => {
    if (!name.trim()) return; setSaving(true);
    try { const b = { name, description: desc, category, fileType }; if(editId) await update(editId,b); else await create(b); reset(); }
    finally { setSaving(false); }
  };
  const openEdit = (d: DocItem) => { setEditId(d._id); setName(d.name); setDesc(d.description||''); setCategory(d.category); setFileType(d.fileType||''); setShow(true); };

  const CAT_STYLES: Record<string,string> = { proposal:'bg-indigo-100 text-indigo-700', contract:'bg-amber-100 text-amber-700', invoice:'bg-emerald-100 text-emerald-700', presentation:'bg-violet-100 text-violet-700', report:'bg-blue-100 text-blue-700', other:'bg-slate-100 text-slate-600' };

  if (loading) return <Loading />;
  if (error)   return <Err msg={error} />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={()=>setShow(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4"/>Add Document
        </button>
      </div>

      {show && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editId?'Edit Document':'Add Document'}</h3>
            <button onClick={reset}><X className="w-4 h-4 text-slate-400"/></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Document name" value={name} onChange={e=>setName(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2"/>
            <select value={category} onChange={e=>setCategory(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
              {['proposal','contract','invoice','presentation','report','other'].map(c=><option key={c} value={c} className="capitalize">{c}</option>)}
            </select>
            <input placeholder="File type (pdf, docx…)" value={fileType} onChange={e=>setFileType(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <textarea rows={2} placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2"/>
          </div>
          <button onClick={save} disabled={saving||!name.trim()} className="mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl">
            {saving?'Saving…':editId?'Update':'Add Document'}
          </button>
        </div>
      )}

      {items.length === 0 ? <Empty msg="No documents yet."/> : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-100 text-left text-xs text-slate-500 uppercase tracking-wide">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Type</th>
              <th className="px-5 py-3 font-medium">Added</th>
              <th className="px-5 py-3 font-medium"></th>
            </tr></thead>
            <tbody>
              {items.map(d=>(
                <tr key={d._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900">{d.name}</p>
                    {d.description && <p className="text-xs text-slate-400 truncate max-w-xs">{d.description}</p>}
                  </td>
                  <td className="px-5 py-4"><span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${CAT_STYLES[d.category]}`}>{d.category}</span></td>
                  <td className="px-5 py-4 text-slate-500 uppercase text-xs">{d.fileType||'—'}</td>
                  <td className="px-5 py-4 text-slate-400 text-xs">{new Date(d.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={()=>openEdit(d)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Pencil className="w-3.5 h-3.5"/></button>
                      <button onClick={()=>{if(window.confirm('Delete?'))remove(d._id);}} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-3.5 h-3.5"/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Follow-Ups Tab ────────────────────────────────────────────────────────────
function FollowUpsTab() {
  const { items, loading, error, create, update, remove } = useResource<FollowUpItem>('follow-ups');
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [channel, setChannel] = useState('call');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const reset = () => { setEditId(null); setTitle(''); setNotes(''); setFollowUpDate(''); setChannel('call'); setContactName(''); setContactPhone(''); setShow(false); };
  const save = async () => {
    if (!title.trim() || !followUpDate) return; setSaving(true);
    try { const b = { title, notes, followUpDate, channel, contactName, contactPhone }; if(editId) await update(editId,b); else await create(b); reset(); }
    finally { setSaving(false); }
  };
  const openEdit = (f: FollowUpItem) => { setEditId(f._id); setTitle(f.title); setNotes(f.notes||''); setFollowUpDate(f.followUpDate.slice(0,16)); setChannel(f.channel); setContactName(f.contactName||''); setContactPhone(f.contactPhone||''); setShow(true); };
  const markDone = (f: FollowUpItem) => update(f._id, { status: f.status==='done'?'pending':'done' });

  const today = new Date(); today.setHours(0,0,0,0);
  const overdue  = items.filter(f => f.status==='pending' && new Date(f.followUpDate) < today);
  const dueToday = items.filter(f => f.status==='pending' && new Date(f.followUpDate)>=today && new Date(f.followUpDate)<new Date(today.getTime()+86400000));
  const upcoming = items.filter(f => f.status==='pending' && new Date(f.followUpDate)>=new Date(today.getTime()+86400000));
  const done     = items.filter(f => f.status==='done');

  if (loading) return <Loading />;
  if (error)   return <Err msg={error} />;

  const FURow = ({ f, accent }: { f: FollowUpItem; accent?: string }) => (
    <div className={`flex items-start gap-3 px-5 py-4 hover:bg-slate-50/60 border-l-4 ${accent||'border-transparent'}`}>
      <button onClick={()=>markDone(f)} className="mt-0.5 shrink-0">
        {f.status==='done' ? <CheckCircle2 className="w-5 h-5 text-emerald-500"/> : <div className="w-5 h-5 rounded-full border-2 border-slate-300"/>}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${f.status==='done'?'line-through text-slate-400':'text-slate-900'}`}>{f.title}</p>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-slate-500">{CHANNEL_ICON[f.channel]}{f.channel}</span>
          {f.contactName && <span className="text-xs text-slate-500">{f.contactName}</span>}
          {f.contactPhone && <span className="text-xs text-slate-400">{f.contactPhone}</span>}
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_STYLE[f.status]}`}>{f.status}</span>
        </div>
        {f.notes && <p className="text-xs text-slate-500 mt-1 italic">"{f.notes}"</p>}
        <p className="text-xs text-slate-400 mt-1">{new Date(f.followUpDate).toLocaleString()}</p>
      </div>
      <div className="flex gap-1 shrink-0">
        <button onClick={()=>openEdit(f)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Pencil className="w-3.5 h-3.5"/></button>
        <button onClick={()=>{if(window.confirm('Delete?'))remove(f._id);}} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-3.5 h-3.5"/></button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={()=>setShow(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4"/>Schedule Follow-Up
        </button>
      </div>

      {show && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editId?'Edit Follow-Up':'Schedule Follow-Up'}</h3>
            <button onClick={reset}><X className="w-4 h-4 text-slate-400"/></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2"/>
            <select value={channel} onChange={e=>setChannel(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
              {['call','email','whatsapp','sms','visit'].map(c=><option key={c} value={c} className="capitalize">{c}</option>)}
            </select>
            <input type="datetime-local" value={followUpDate} onChange={e=>setFollowUpDate(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <input placeholder="Contact Name" value={contactName} onChange={e=>setContactName(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <input placeholder="Contact Phone" value={contactPhone} onChange={e=>setContactPhone(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <textarea rows={2} placeholder="Notes" value={notes} onChange={e=>setNotes(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2"/>
          </div>
          <button onClick={save} disabled={saving||!title.trim()||!followUpDate} className="mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl">
            {saving?'Saving…':editId?'Update':'Schedule'}
          </button>
        </div>
      )}

      {items.length === 0 ? <Empty msg="No follow-ups scheduled."/> : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-50">
          {overdue.length>0  && <><div className="px-5 py-2 bg-red-50 text-xs font-semibold text-red-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5"/>Overdue ({overdue.length})</div>{overdue.map(f=><FURow key={f._id} f={f} accent="border-red-400"/>)}</>}
          {dueToday.length>0 && <><div className="px-5 py-2 bg-amber-50 text-xs font-semibold text-amber-700 flex items-center gap-1"><Clock className="w-3.5 h-3.5"/>Due Today ({dueToday.length})</div>{dueToday.map(f=><FURow key={f._id} f={f} accent="border-amber-400"/>)}</>}
          {upcoming.length>0 && <><div className="px-5 py-2 bg-slate-50 text-xs font-semibold text-slate-600">Upcoming ({upcoming.length})</div>{upcoming.map(f=><FURow key={f._id} f={f} accent="border-indigo-300"/>)}</>}
          {done.length>0     && <><div className="px-5 py-2 bg-slate-50 text-xs font-semibold text-slate-500">Done ({done.length})</div>{done.map(f=><FURow key={f._id} f={f}/>)}</>}
        </div>
      )}
    </div>
  );
}

// ── Visits Tab ────────────────────────────────────────────────────────────────
function VisitsTab() {
  const { items, loading, error, create, update, remove } = useResource<VisitItem>('visits');
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [purpose, setPurpose] = useState('');
  const [outcome, setOutcome] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [contactName, setContactName] = useState('');
  const [saving, setSaving] = useState(false);

  const reset = () => { setEditId(null); setTitle(''); setAddress(''); setCity(''); setPurpose(''); setOutcome(''); setVisitDate(''); setContactName(''); setShow(false); };
  const save = async () => {
    if (!title.trim()||!visitDate) return; setSaving(true);
    try { const b={title,address,city,purpose,outcome,visitDate,contactName}; if(editId) await update(editId,b); else await create(b); reset(); }
    finally { setSaving(false); }
  };
  const openEdit = (v: VisitItem) => { setEditId(v._id); setTitle(v.title); setAddress(v.address||''); setCity(v.city||''); setPurpose(v.purpose||''); setOutcome(v.outcome||''); setVisitDate(v.visitDate.slice(0,16)); setContactName(v.contactName||''); setShow(true); };
  const markDone = (v: VisitItem) => update(v._id, { status: v.status==='completed'?'planned':'completed' });

  const STATUS_VISIT: Record<string,string> = { planned:'bg-indigo-100 text-indigo-700', completed:'bg-emerald-100 text-emerald-700', cancelled:'bg-red-100 text-red-600', rescheduled:'bg-amber-100 text-amber-700' };

  if (loading) return <Loading />;
  if (error)   return <Err msg={error} />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={()=>setShow(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4"/>Log Visit
        </button>
      </div>

      {show && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editId?'Edit Visit':'Log Visit'}</h3>
            <button onClick={reset}><X className="w-4 h-4 text-slate-400"/></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Visit title" value={title} onChange={e=>setTitle(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2"/>
            <input placeholder="Address" value={address} onChange={e=>setAddress(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <input placeholder="City" value={city} onChange={e=>setCity(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <input type="datetime-local" value={visitDate} onChange={e=>setVisitDate(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <input placeholder="Contact Name" value={contactName} onChange={e=>setContactName(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <textarea rows={2} placeholder="Purpose" value={purpose} onChange={e=>setPurpose(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2"/>
            <textarea rows={2} placeholder="Outcome" value={outcome} onChange={e=>setOutcome(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2"/>
          </div>
          <button onClick={save} disabled={saving||!title.trim()||!visitDate} className="mt-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl">
            {saving?'Saving…':editId?'Update':'Log Visit'}
          </button>
        </div>
      )}

      {items.length===0 ? <Empty msg="No visits logged yet."/> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(v=>(
            <div key={v._id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-start justify-between">
                <span className="w-9 h-9 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center shrink-0"><MapPin className="w-4 h-4"/></span>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_VISIT[v.status]}`}>{v.status}</span>
              </div>
              <div>
                <p className="font-semibold text-slate-900 text-sm">{v.title}</p>
                {v.address && <p className="text-xs text-slate-500 mt-0.5">{v.address}{v.city?`, ${v.city}`:''}</p>}
                {v.contactName && <p className="text-xs text-slate-500 mt-0.5">Contact: {v.contactName}</p>}
                {v.purpose && <p className="text-xs text-slate-400 mt-1 line-clamp-2">{v.purpose}</p>}
              </div>
              <p className="text-xs text-slate-400">{new Date(v.visitDate).toLocaleString()}</p>
              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <button onClick={()=>markDone(v)} className={`text-xs font-medium px-3 py-1.5 rounded-lg ${v.status==='completed'?'bg-slate-100 text-slate-600':'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}>
                  {v.status==='completed'?'Mark Planned':'Mark Done'}
                </button>
                <div className="flex gap-1">
                  <button onClick={()=>openEdit(v)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Pencil className="w-3.5 h-3.5"/></button>
                  <button onClick={()=>{if(window.confirm('Delete?'))remove(v._id);}} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Route Planner Tab ─────────────────────────────────────────────────────────
function RoutesTab() {
  const { items, loading, error, create, update, remove } = useResource<RouteItem>('routes');
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startLocation, setStartLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [stops, setStops] = useState([{ address: '', contactName: '', contactPhone: '' }]);
  const [saving, setSaving] = useState(false);

  const reset = () => { setEditId(null); setTitle(''); setDate(''); setStartLocation(''); setNotes(''); setStops([{ address:'', contactName:'', contactPhone:'' }]); setShow(false); };

  const save = async () => {
    if (!title.trim()||!date) return; setSaving(true);
    try {
      const stopsPayload = stops.filter(s=>s.address.trim()).map((s,i)=>({ order:i+1, address:s.address, contactName:s.contactName, contactPhone:s.contactPhone }));
      const b = { title, date, startLocation, notes, stops: stopsPayload };
      if (editId) await update(editId, b); else await create(b);
      reset();
    } finally { setSaving(false); }
  };

  const openEdit = (r: RouteItem) => {
    setEditId(r._id); setTitle(r.title); setDate(r.date.slice(0,10)); setStartLocation(r.startLocation||''); setNotes(r.notes||'');
    setStops(r.stops?.map(s=>({ address:s.address, contactName:s.contactName||'', contactPhone:'' })) || [{ address:'', contactName:'', contactPhone:'' }]);
    setShow(true);
  };

  const addStop = () => setStops(s=>[...s, { address:'', contactName:'', contactPhone:'' }]);
  const removeStop = (i: number) => setStops(s=>s.filter((_,idx)=>idx!==i));
  const updateStop = (i: number, field: string, val: string) => setStops(s=>s.map((x,idx)=>idx===i?{...x,[field]:val}:x));

  const STATUS_ROUTE: Record<string,string> = { planned:'bg-indigo-100 text-indigo-700', in_progress:'bg-blue-100 text-blue-700', completed:'bg-emerald-100 text-emerald-700', cancelled:'bg-red-100 text-red-600' };

  if (loading) return <Loading />;
  if (error)   return <Err msg={error} />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={()=>setShow(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl">
          <Plus className="w-4 h-4"/>Plan Route
        </button>
      </div>

      {show && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{editId?'Edit Route':'Plan New Route'}</h3>
            <button onClick={reset}><X className="w-4 h-4 text-slate-400"/></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input placeholder="Route title" value={title} onChange={e=>setTitle(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2"/>
            <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <input placeholder="Start location" value={startLocation} onChange={e=>setStartLocation(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
            <textarea rows={2} placeholder="Notes" value={notes} onChange={e=>setNotes(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm col-span-2"/>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700">Stops</p>
              <button onClick={addStop} className="text-xs text-indigo-600 font-medium flex items-center gap-1 hover:underline"><Plus className="w-3 h-3"/>Add Stop</button>
            </div>
            {stops.map((s,i)=>(
              <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center shrink-0 mt-1">{i+1}</span>
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input placeholder="Address *" value={s.address} onChange={e=>updateStop(i,'address',e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm sm:col-span-2"/>
                  <input placeholder="Contact Name" value={s.contactName} onChange={e=>updateStop(i,'contactName',e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"/>
                </div>
                {stops.length>1 && <button onClick={()=>removeStop(i)} className="p-1.5 text-red-400 hover:text-red-600 mt-1"><X className="w-4 h-4"/></button>}
              </div>
            ))}
          </div>

          <button onClick={save} disabled={saving||!title.trim()||!date} className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl">
            {saving?'Saving…':editId?'Update Route':'Create Route'}
          </button>
        </div>
      )}

      {items.length===0 ? <Empty msg="No routes planned yet."/> : (
        <div className="space-y-3">
          {items.map(r=>(
            <div key={r._id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 cursor-pointer hover:bg-slate-50/60" onClick={()=>setExpanded(expanded===r._id?null:r._id)}>
                <span className="w-9 h-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0"><Map className="w-4 h-4"/></span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 text-sm">{r.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{new Date(r.date).toLocaleDateString()} · {r.stops?.length||0} stops{r.startLocation?` · From: ${r.startLocation}`:''}</p>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_ROUTE[r.status]}`}>{r.status.replace('_',' ')}</span>
                <div className="flex gap-1 ml-2" onClick={e=>e.stopPropagation()}>
                  <button onClick={()=>openEdit(r)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><Pencil className="w-3.5 h-3.5"/></button>
                  <button onClick={()=>{if(window.confirm('Delete?'))remove(r._id);}} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
              </div>

              {expanded===r._id && r.stops && r.stops.length>0 && (
                <div className="px-5 pb-4 pt-1 border-t border-slate-100">
                  <div className="space-y-2">
                    {r.stops.map((s,i)=>(
                      <div key={i} className="flex items-center gap-3 py-2">
                        <div className="flex flex-col items-center">
                          <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${s.status==='visited'?'bg-emerald-500 text-white':s.status==='skipped'?'bg-slate-300 text-slate-600':'bg-indigo-600 text-white'}`}>{s.order}</span>
                          {i < r.stops!.length-1 && <div className="w-0.5 h-4 bg-slate-200 mt-1"/>}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm font-medium ${s.status==='skipped'?'line-through text-slate-400':'text-slate-800'}`}>{s.address}</p>
                          {s.contactName && <p className="text-xs text-slate-500">{s.contactName}</p>}
                        </div>
                        <div className="flex gap-1">
                          <button onClick={()=>{ const updated={...r, stops:r.stops!.map((x,idx)=>idx===i?{...x,status:x.status==='visited'?'pending':'visited'}:x)}; update(r._id, updated); }} className={`text-xs px-2.5 py-1 rounded-lg font-medium ${s.status==='visited'?'bg-slate-100 text-slate-600':'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}>
                            {s.status==='visited'?'Undo':'Visited'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {r.notes && <p className="text-xs text-slate-500 mt-3 border-t border-slate-100 pt-3 italic">{r.notes}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
