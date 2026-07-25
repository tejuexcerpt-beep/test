import { useState, useEffect } from 'react';
import {
  Smartphone, Bell, Tablet, Send, Plus, Download,
  Wifi, WifiOff, MoreVertical, Apple, PlayCircle, Loader2,
  Monitor, X, CheckCircle,
} from 'lucide-react';
import api from '../../api/axios';

type Tab = 'overview' | 'notifications' | 'devices';

interface OverviewData {
  activeDevices: number;
  totalInstalls: number;
  notificationsSent: number;
  avgOpenRate: string;
}

interface NotifRow {
  id: string;
  title: string;
  message: string;
  type: string;
  sentTo: number;
  opened: number;
  sentAt: string;
  link?: string;
}

interface DeviceRow {
  id: string;
  user: string;
  email: string;
  role: string;
  platform: 'ios' | 'android' | 'web' | 'unknown';
  model: string;
  appVersion: string;
  lastActive: string;
  online: boolean;
}

interface PlatformSplit {
  android: number;
  ios: number;
  web: number;
  total: number;
}

// ── helpers ───────────────────────────────────────────────────────────────────
function Loading() {
  return (
    <div className="flex items-center justify-center h-48 text-slate-400">
      <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading...
    </div>
  );
}
function Err({ msg }: { msg: string }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-sm">{msg}</div>
  );
}
function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
      {icon}{label}
    </button>
  );
}
function SummaryCard({ label, value, icon, color, bg }: { label: string; value: string | number; icon: React.ReactNode; color: string; bg: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between">
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg} ${color}`}>{icon}</div>
    </div>
  );
}

// ── Root component ────────────────────────────────────────────────────────────
export default function MobileCRM() {
  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewErr, setOverviewErr] = useState<string | null>(null);
  const [showSendForm, setShowSendForm] = useState(false);

  useEffect(() => {
    api.get('/mobile-crm/overview')
      .then((r) => { if (r.data.success) setOverview(r.data.data); })
      .catch((e) => setOverviewErr(e.response?.data?.message || e.message))
      .finally(() => setLoadingOverview(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mobile CRM</h1>
          <p className="text-sm text-slate-500 mt-1">App usage, push notifications, and connected devices.</p>
        </div>
        {tab === 'notifications' && (
          <button
            onClick={() => setShowSendForm(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
          >
            <Send className="w-4 h-4" />Send Notification
          </button>
        )}
      </div>

      {/* Summary cards */}
      {loadingOverview ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 h-20 animate-pulse bg-slate-50" />
          ))}
        </div>
      ) : overviewErr ? <Err msg={overviewErr} /> : overview ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          <SummaryCard label="Active Devices"      value={overview.activeDevices}     icon={<Wifi className="w-5 h-5" />}        color="text-emerald-600" bg="bg-emerald-100" />
          <SummaryCard label="Total Installs"      value={overview.totalInstalls}     icon={<Download className="w-5 h-5" />}    color="text-indigo-600"  bg="bg-indigo-100" />
          <SummaryCard label="Notifications Sent"  value={overview.notificationsSent} icon={<Bell className="w-5 h-5" />}        color="text-amber-600"   bg="bg-amber-100" />
          <SummaryCard label="Avg Open Rate"       value={overview.avgOpenRate}       icon={<Smartphone className="w-5 h-5" />}  color="text-violet-600"  bg="bg-violet-100" />
        </div>
      ) : null}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        <TabButton active={tab === 'overview'}      onClick={() => setTab('overview')}      icon={<Smartphone className="w-4 h-4" />} label="Overview" />
        <TabButton active={tab === 'notifications'} onClick={() => setTab('notifications')} icon={<Bell className="w-4 h-4" />}       label="Push Notifications" />
        <TabButton active={tab === 'devices'}       onClick={() => setTab('devices')}       icon={<Tablet className="w-4 h-4" />}     label="Devices" />
      </div>

      {/* Send notification modal */}
      {showSendForm && <SendNotifModal onClose={() => setShowSendForm(false)} />}

      {tab === 'overview'      && <OverviewTab />}
      {tab === 'notifications' && <NotificationsTab />}
      {tab === 'devices'       && <DevicesTab />}
    </div>
  );
}

// ── Send Notification Modal ───────────────────────────────────────────────────
function SendNotifModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');
  const [type, setType] = useState('info');
  const [roles, setRoles] = useState<string[]>(['student', 'crm', 'telecaller']);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const ALL_ROLES = ['student', 'crm', 'telecaller', 'hr', 'partner'];

  const toggleRole = (r: string) =>
    setRoles((prev) => prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]);

  const submit = async () => {
    if (!title.trim() || !message.trim()) return;
    setSubmitting(true); setErr(null); setSuccess(null);
    try {
      const res = await api.post('/mobile-crm/notifications/send', { title, message, link, type, targetRoles: roles });
      if (res.data.success) setSuccess(res.data.message);
    } catch (e: any) {
      setErr(e.response?.data?.message || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">Send Push Notification</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
      </div>
      {success ? (
        <div className="flex items-center gap-2 text-emerald-600 text-sm py-4">
          <CheckCircle className="w-5 h-5" />{success}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <option value="info">Info</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
            <option value="reminder">Reminder</option>
            <option value="offer">Offer</option>
          </select>
          <textarea rows={3} placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <input type="text" placeholder="Link (optional)" value={link} onChange={(e) => setLink(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-slate-500">Target:</span>
            {ALL_ROLES.map((r) => (
              <button key={r} onClick={() => toggleRole(r)} className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize transition-colors ${roles.includes(r) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{r}</button>
            ))}
          </div>
          {err && <p className="md:col-span-2 text-red-600 text-xs">{err}</p>}
          <div className="md:col-span-2 flex gap-2">
            <button onClick={submit} disabled={submitting || !title.trim() || !message.trim()} className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl flex items-center gap-2">
              <Send className="w-4 h-4" />{submitting ? 'Sending...' : 'Send'}
            </button>
            <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Overview Tab ──────────────────────────────────────────────────────────────
function OverviewTab() {
  const [split, setSplit] = useState<PlatformSplit | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/mobile-crm/devices')
      .then((r) => { if (r.data.success) setSplit(r.data.platformSplit); })
      .finally(() => setLoading(false));
  }, []);

  const total = split?.total || 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Platform split */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Platform Split</h2>
        {loading ? <Loading /> : (
          <div className="space-y-4">
            {[
              { key: 'android', label: 'Android', icon: <PlayCircle className="w-4 h-4 text-emerald-600" />, bar: 'bg-emerald-500', count: split?.android ?? 0 },
              { key: 'ios',     label: 'iOS',     icon: <Apple className="w-4 h-4 text-slate-700" />,        bar: 'bg-slate-700',   count: split?.ios ?? 0 },
              { key: 'web',     label: 'Web',     icon: <Monitor className="w-4 h-4 text-indigo-600" />,     bar: 'bg-indigo-500',  count: split?.web ?? 0 },
            ].map(({ key, label, icon, bar, count }) => (
              <div key={key}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="flex items-center gap-1.5 text-slate-600">{icon} {label}</span>
                  <span className="font-medium text-slate-900">{count} devices</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full ${bar} rounded-full transition-all`} style={{ width: `${(count / total) * 100}%` }} />
                </div>
              </div>
            ))}
            {split?.total === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">No devices registered yet — users need to log in from a device.</p>
            )}
          </div>
        )}
      </div>
      {/* Get the app CTA */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col items-center justify-center text-center">
        <span className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
          <Smartphone className="w-7 h-7" />
        </span>
        <h2 className="text-lg font-semibold text-slate-900">Get the Mobile App</h2>
        <p className="text-sm text-slate-500 mt-1 max-w-xs">Share this with your team to install SMaRT Simulator CRM on their phones.</p>
        <div className="flex gap-2 mt-4">
          <button className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
            <PlayCircle className="w-4 h-4" /> Google Play
          </button>
          <button className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50">
            <Apple className="w-4 h-4" /> App Store
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Notifications Tab ─────────────────────────────────────────────────────────
function NotificationsTab() {
  const [notifs, setNotifs] = useState<NotifRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get('/mobile-crm/notifications')
      .then((r) => { if (r.data.success) setNotifs(r.data.data); else throw new Error(r.data.message); })
      .catch((e) => setError(e.response?.data?.message || e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <Err msg={error} />;
  if (notifs.length === 0) return <div className="p-10 text-center text-slate-400 text-sm">No notifications sent yet.</div>;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-50">
      {notifs.map((n) => {
        const openRate = n.sentTo > 0 ? Math.round((n.opened / n.sentTo) * 100) : 0;
        return (
          <div key={n.id} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50/60 transition-colors">
            <div className="flex items-center gap-3">
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${n.type === 'success' ? 'bg-emerald-100 text-emerald-600' : n.type === 'warning' ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}>
                <Bell className="w-4 h-4" />
              </span>
              <div>
                <p className="font-medium text-slate-900 text-sm">{n.title}</p>
                <p className="text-xs text-slate-500 mt-0.5 max-w-sm truncate">{n.message}</p>
              </div>
            </div>
            <div className="text-right shrink-0 ml-4">
              <p className="text-xs text-slate-500">{new Date(n.sentAt).toLocaleString()}</p>
              <p className="text-xs font-medium text-slate-700 mt-0.5">{n.opened}/{n.sentTo} opened ({openRate}%)</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Devices Tab ───────────────────────────────────────────────────────────────
const PLATFORM_ICON: Record<string, React.ReactNode> = {
  ios:     <Apple className="w-4 h-4" />,
  android: <PlayCircle className="w-4 h-4" />,
  web:     <Monitor className="w-4 h-4" />,
  unknown: <Smartphone className="w-4 h-4" />,
};

function DevicesTab() {
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search)        params.search   = search;
      if (filterPlatform) params.platform = filterPlatform;
      if (filterStatus)  params.status   = filterStatus;
      const r = await api.get('/mobile-crm/devices', { params });
      if (r.data.success) setDevices(r.data.data);
      else throw new Error(r.data.message);
    } catch (e: any) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDevices(); }, [search, filterPlatform, filterStatus]);

  if (error) return <Err msg={error} />;

  return (
    <div className="space-y-3">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text" placeholder="Search user…" value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm w-56"
        />
        <select value={filterPlatform} onChange={(e) => setFilterPlatform(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <option value="">All Platforms</option>
          <option value="android">Android</option>
          <option value="ios">iOS</option>
          <option value="web">Web</option>
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <option value="">All Status</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {loading ? <Loading /> : devices.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">No devices found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs text-slate-500 uppercase tracking-wide">
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Device</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Last Active</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {devices.map((d) => (
                <tr key={d.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900">{d.user}</p>
                    <p className="text-xs text-slate-400">{d.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-slate-600">
                      {PLATFORM_ICON[d.platform]}
                      <span>{d.model}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 capitalize">{d.role}</span>
                  </td>
                  <td className="px-5 py-4">
                    {d.online ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-600"><Wifi className="w-3.5 h-3.5" /> Online</span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-medium text-slate-400"><WifiOff className="w-3.5 h-3.5" /> Offline</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-slate-500 text-xs">{d.lastActive}</td>
                  <td className="px-5 py-4">
                    <button className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 float-right">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
