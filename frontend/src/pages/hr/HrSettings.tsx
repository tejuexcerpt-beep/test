import React, { useEffect, useState } from 'react';
import {
  Settings,
  Users,
  Calendar,
  DollarSign,
  Briefcase,
  Building,
  UserCog,
  Mail,
  Bell,
  Shield,
  Save,
  RefreshCw,
  Plus,
  Trash2,
  Edit,
  Check,
  X,
  ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';

interface SettingsData {
  leaveTypes: { id: string; name: string; defaultDays: number; color: string }[];
  departments: string[];
  designations: string[];
  holidayCalendar: { date: string; name: string; type: string }[];
  salaryComponents: { name: string; type: 'earning' | 'deduction'; default: number }[];
  shiftTimings: { name: string; start: string; end: string; days: string[] }[];
  weekOff: string[];
}

const HrSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [activeTab, setActiveTab] = useState('leave');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', defaultDays: 0, color: '#6366f1' });

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/hr/settings');
      setSettings(res.data.data);
    } catch (err) {
      toast.error('Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const saveSettings = async () => {
    setSaving(true);
    try {
      await api.put('/hr/settings', settings);
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const addLeaveType = () => {
    if (!settings) return;
    setSettings({
      ...settings,
      leaveTypes: [
        ...settings.leaveTypes,
        {
          id: `lt-${Date.now()}`,
          name: newItem.name,
          defaultDays: newItem.defaultDays,
          color: newItem.color,
        },
      ],
    });
    setShowAddModal(false);
    setNewItem({ name: '', defaultDays: 0, color: '#6366f1' });
  };

  const removeLeaveType = (id: string) => {
    if (!settings) return;
    setSettings({
      ...settings,
      leaveTypes: settings.leaveTypes.filter(lt => lt.id !== id),
    });
  };

  if (loading) return <Loader size={48} />;
  if (!settings) return (
    <div className="text-center py-12 text-gray-500">
      <Settings size={48} className="mx-auto mb-4 opacity-30" />
      <p>No settings available</p>
    </div>
  );

  const tabs = [
    { id: 'leave', label: 'Leave Settings', icon: Calendar },
    { id: 'department', label: 'Departments', icon: Building },
    { id: 'designation', label: 'Designations', icon: Briefcase },
    { id: 'holiday', label: 'Holidays', icon: Calendar },
    { id: 'salary', label: 'Salary Components', icon: DollarSign },
    { id: 'shift', label: 'Shift Timings', icon: UserCog },
    { id: 'general', label: 'General', icon: Settings },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings size={24} className="text-primary-600" />
            HR Settings
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Configure HR policies and system settings
          </p>
        </div>
        <button
          onClick={saveSettings}
          disabled={saving}
          className="btn-primary inline-flex items-center gap-2"
        >
          {saving ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={16} /> Save Settings
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-1 border-b border-gray-200 dark:border-gray-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon size={16} /> {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="card p-6">
        {/* Leave Settings */}
        {activeTab === 'leave' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Leave Types</h3>
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary text-sm inline-flex items-center gap-1"
              >
                <Plus size={16} /> Add Leave Type
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Default Days</th>
                    <th className="px-3 py-2">Color</th>
                    <th className="px-3 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {settings.leaveTypes.map((lt) => (
                    <tr key={lt.id} className="border-b border-gray-50 dark:border-gray-800/50">
                      <td className="px-3 py-2 font-medium">{lt.name}</td>
                      <td className="px-3 py-2">{lt.defaultDays}</td>
                      <td className="px-3 py-2">
                        <span className="w-6 h-6 rounded inline-block" style={{ backgroundColor: lt.color }} />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          onClick={() => removeLeaveType(lt.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Department Settings */}
        {activeTab === 'department' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Departments</h3>
              <button className="btn-primary text-sm inline-flex items-center gap-1">
                <Plus size={16} /> Add Department
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {settings.departments.map((dept, index) => (
                <div key={index} className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-1.5">
                  <span className="text-sm">{dept}</span>
                  <button className="text-gray-400 hover:text-red-500">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Designation Settings */}
        {activeTab === 'designation' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Designations</h3>
              <button className="btn-primary text-sm inline-flex items-center gap-1">
                <Plus size={16} /> Add Designation
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {settings.designations.map((desig, index) => (
                <div key={index} className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-1.5">
                  <span className="text-sm">{desig}</span>
                  <button className="text-gray-400 hover:text-red-500">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Holiday Settings */}
        {activeTab === 'holiday' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Holiday Calendar</h3>
              <button className="btn-primary text-sm inline-flex items-center gap-1">
                <Plus size={16} /> Add Holiday
              </button>
            </div>
            <div className="space-y-2">
              {settings.holidayCalendar?.map((holiday, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                  <div>
                    <p className="font-medium">{holiday.name}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(holiday.date).toLocaleDateString()} • {holiday.type}
                    </p>
                  </div>
                  <button className="text-red-500 hover:text-red-700">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Salary Components */}
        {activeTab === 'salary' && (
          <div className="space-y-4">
            <h3 className="font-semibold">Salary Components</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                    <th className="px-3 py-2">Component</th>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Default Value</th>
                  </tr>
                </thead>
                <tbody>
                  {settings.salaryComponents?.map((comp, index) => (
                    <tr key={index} className="border-b border-gray-50 dark:border-gray-800/50">
                      <td className="px-3 py-2 font-medium">{comp.name}</td>
                      <td className="px-3 py-2">
                        <Badge variant={comp.type === 'earning' ? 'success' : 'danger'}>
                          {comp.type}
                        </Badge>
                      </td>
                      <td className="px-3 py-2">{comp.default}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Shift Timings */}
        {activeTab === 'shift' && (
          <div className="space-y-4">
            <h3 className="font-semibold">Shift Timings</h3>
            <div className="space-y-3">
              {settings.shiftTimings?.map((shift, index) => (
                <div key={index} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{shift.name}</p>
                      <p className="text-sm text-gray-500">
                        {shift.start} - {shift.end}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button className="text-blue-500 hover:text-blue-700">
                        <Edit size={15} />
                      </button>
                      <button className="text-red-500 hover:text-red-700">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {shift.days.map((day) => (
                      <span key={day} className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 rounded text-xs">
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="space-y-4">
            <div>
              <label className="label-field">Company Name</label>
              <input className="input-field" placeholder="Enter company name" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-field">Week Off</label>
                <select className="input-field">
                  <option value="sunday">Sunday</option>
                  <option value="saturday">Saturday</option>
                  <option value="friday">Friday</option>
                </select>
              </div>
              <div>
                <label className="label-field">Working Hours</label>
                <input className="input-field" placeholder="e.g., 9:00 AM - 6:00 PM" />
              </div>
            </div>
            <div>
              <label className="label-field">Time Zone</label>
              <select className="input-field">
                <option value="IST">IST (UTC+5:30)</option>
                <option value="UTC">UTC</option>
                <option value="EST">EST</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Leave Type"
        size="md"
      >
        <form onSubmit={(e) => { e.preventDefault(); addLeaveType(); }} className="space-y-4">
          <div>
            <label className="label-field">Leave Type Name *</label>
            <input
              required
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="input-field"
              placeholder="e.g., Casual Leave"
            />
          </div>
          <div>
            <label className="label-field">Default Days</label>
            <input
              type="number"
              value={newItem.defaultDays}
              onChange={(e) => setNewItem({ ...newItem, defaultDays: Number(e.target.value) })}
              className="input-field"
              placeholder="12"
            />
          </div>
          <div>
            <label className="label-field">Color</label>
            <input
              type="color"
              value={newItem.color}
              onChange={(e) => setNewItem({ ...newItem, color: e.target.value })}
              className="h-10 w-20 rounded border"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Add Leave Type
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default HrSettings;