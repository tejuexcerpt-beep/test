import React, { useState } from 'react';
import toast from 'react-hot-toast';

const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState({ platformName: 'SMaRT Simulator', timezone: 'Asia/Kolkata', currency: 'INR', language: 'en', maintenanceMode: false });

  const handleSave = (e: React.FormEvent) => { e.preventDefault(); toast.success('Settings saved'); };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Global configuration for SMaRT Simulator</p>
      </div>
      <form onSubmit={handleSave} className="card max-w-xl space-y-4">
        <div>
          <label className="label-field">Platform Name</label>
          <input value={settings.platformName} onChange={(e) => setSettings({ ...settings, platformName: e.target.value })} className="input-field" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-field">Timezone</label>
            <input value={settings.timezone} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-field">Currency</label>
            <input value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} className="input-field" />
          </div>
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={settings.maintenanceMode} onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })} />
          Maintenance Mode
        </label>
        <button type="submit" className="btn-primary">Save Settings</button>
      </form>
    </div>
  );
};
export default SettingsPage;
