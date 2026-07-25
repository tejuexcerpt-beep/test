import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Settings as SettingsIcon, Save } from 'lucide-react';
import { HrSetting } from '../../types/hr';
import { getHrSettings, bulkUpdateHrSettings } from '../../api/hr';

const labelMap: Record<string, string> = {
  'hr.working_hours_start': 'Working Hours Start',
  'hr.working_hours_end': 'Working Hours End',
  'hr.working_days_per_week': 'Working Days Per Week',
  'hr.late_grace_minutes': 'Late Grace Period (minutes)',
  'hr.casual_leave_annual': 'Casual Leave (days/year)',
  'hr.sick_leave_annual': 'Sick Leave (days/year)',
  'hr.earned_leave_annual': 'Earned Leave (days/year)',
  'hr.probation_period_months': 'Probation Period (months)',
  'hr.payroll_cutoff_day': 'Payroll Cutoff Day',
  'hr.notify_on_leave_request': 'Notify HR on New Leave Requests',
};

const groupMap: Record<string, string> = {
  'hr.working_hours_start': 'Attendance',
  'hr.working_hours_end': 'Attendance',
  'hr.working_days_per_week': 'Attendance',
  'hr.late_grace_minutes': 'Attendance',
  'hr.casual_leave_annual': 'Leave Policy',
  'hr.sick_leave_annual': 'Leave Policy',
  'hr.earned_leave_annual': 'Leave Policy',
  'hr.notify_on_leave_request': 'Leave Policy',
  'hr.probation_period_months': 'Employment',
  'hr.payroll_cutoff_day': 'Payroll',
};

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<HrSetting[]>([]);
  const [values, setValues] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getHrSettings();
      setSettings(data);
      setValues(Object.fromEntries(data.map((s) => [s.key, s.value])));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load settings');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleChange = (key: string, value: any) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = settings.map((s) => ({ key: s.key, value: values[s.key] }));
      const updated = await bulkUpdateHrSettings(payload);
      setSettings(updated);
      toast.success('Settings saved successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    }
    setSaving(false);
  };

  const grouped = settings.reduce<Record<string, HrSetting[]>>((acc, s) => {
    const group = groupMap[s.key] || 'Other';
    if (!acc[group]) acc[group] = [];
    acc[group].push(s);
    return acc;
  }, {});

  const renderInput = (s: HrSetting) => {
    if (s.type === 'boolean') {
      return (
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={!!values[s.key]}
            onChange={(e) => handleChange(s.key, e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm text-gray-500">{values[s.key] ? 'Enabled' : 'Disabled'}</span>
        </label>
      );
    }
    if (s.type === 'number') {
      return (
        <input
          type="number"
          value={values[s.key] ?? ''}
          onChange={(e) => handleChange(s.key, Number(e.target.value))}
          className="input-field"
        />
      );
    }
    if (s.key.includes('hours')) {
      return (
        <input
          type="time"
          value={values[s.key] ?? ''}
          onChange={(e) => handleChange(s.key, e.target.value)}
          className="input-field"
        />
      );
    }
    return (
      <input
        type="text"
        value={values[s.key] ?? ''}
        onChange={(e) => handleChange(s.key, e.target.value)}
        className="input-field"
      />
    );
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-gray-400">Loading settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">HR Settings</h1>
        <button onClick={handleSave} disabled={saving} className="btn-primary px-4 py-2 disabled:opacity-60 inline-flex items-center gap-2">
          <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {Object.entries(grouped).map(([group, items]) => (
        <div key={group} className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><SettingsIcon size={18} /> {group}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map((s) => (
              <div key={s.key}>
                <label className="label-field">{labelMap[s.key] || s.key}</label>
                {renderInput(s)}
                {s.description && <p className="text-xs text-gray-400 mt-1">{s.description}</p>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Settings;