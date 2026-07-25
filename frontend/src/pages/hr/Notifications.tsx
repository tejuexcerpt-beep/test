import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bell, Send, Trash2, Users, CheckCheck } from 'lucide-react';
import Badge from '../../components/common/Badge';
import { Employee, HrNotification } from '../../types/hr';
import {
  getSentNotifications, getNotificationTargetEmployees, sendHrNotification, deleteHrNotification,
} from '../../api/hr';

const typeOptions = [
  { value: 'announcement', label: 'Announcement' },
  { value: 'info', label: 'Info' },
  { value: 'reminder', label: 'Reminder' },
  { value: 'alert', label: 'Alert' },
  { value: 'congratulation', label: 'Congratulation' },
];

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<HrNotification[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const [form, setForm] = useState({ title: '', message: '', type: 'announcement' });
  const [targetMode, setTargetMode] = useState<'all' | 'selected'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      const [notifs, emps] = await Promise.all([getSentNotifications(), getNotificationTargetEmployees()]);
      setNotifications(notifs);
      setEmployees(emps);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load notifications');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleSelected = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return toast.error('Title and message are required');
    if (targetMode === 'selected' && selectedIds.length === 0) return toast.error('Select at least one employee');

    setSending(true);
    try {
      await sendHrNotification({
        title: form.title.trim(),
        message: form.message.trim(),
        type: form.type,
        targetEmployeeIds: targetMode === 'all' ? 'all' : selectedIds,
      });
      toast.success('Notification sent successfully');
      setForm({ title: '', message: '', type: 'announcement' });
      setSelectedIds([]);
      setTargetMode('all');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send notification');
    }
    setSending(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this notification and its delivery records?')) return;
    try {
      await deleteHrNotification(id);
      toast.success('Notification deleted');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Notifications</h1>

      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Send size={18} /> Send New Notification</h3>
        <form onSubmit={handleSend} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-field">Title</label>
              <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
                {typeOptions.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label-field">Message</label>
            <textarea required rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field" />
          </div>

          <div>
            <label className="label-field">Send To</label>
            <div className="flex gap-4 mb-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="radio" checked={targetMode === 'all'} onChange={() => setTargetMode('all')} />
                All Employees
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="radio" checked={targetMode === 'selected'} onChange={() => setTargetMode('selected')} />
                Select Employees
              </label>
            </div>

            {targetMode === 'selected' && (
              <div className="max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-800 rounded-lg p-2 space-y-1">
                {employees.map((e) => (
                  <label key={e._id} className="flex items-center gap-2 text-sm p-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 rounded cursor-pointer">
                    <input type="checkbox" checked={selectedIds.includes(e._id)} onChange={() => toggleSelected(e._id)} />
                    {e.userId.firstName} {e.userId.lastName} ({e.employeeId})
                  </label>
                ))}
                {employees.length === 0 && <p className="text-sm text-gray-400 p-1.5">No employees found.</p>}
              </div>
            )}
          </div>

          <button type="submit" disabled={sending} className="btn-primary px-4 py-2 disabled:opacity-60 inline-flex items-center gap-2">
            <Send size={16} /> {sending ? 'Sending...' : 'Send Notification'}
          </button>
        </form>
      </div>

      <div>
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Bell size={18} /> Sent Notifications</h3>
        {loading ? (
          <div className="text-center py-10 text-gray-400">Loading...</div>
        ) : notifications.length === 0 ? (
          <div className="card text-center py-10 text-gray-400">No notifications sent yet.</div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div key={n._id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">{n.title}</p>
                      <Badge variant="default">{n.type}</Badge>
                    </div>
                    <p className="text-sm text-gray-500">{n.message}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span className="inline-flex items-center gap-1"><Users size={12} /> Sent to {n.sentCount}</span>
                      <span className="inline-flex items-center gap-1"><CheckCheck size={12} /> Read by {n.readCount}</span>
                      <span>{n.sentAt ? new Date(n.sentAt).toLocaleString() : new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(n._id)} className="text-red-500 hover:text-red-700 shrink-0">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;