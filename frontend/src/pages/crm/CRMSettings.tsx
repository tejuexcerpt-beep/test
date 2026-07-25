import React, { useEffect, useState } from 'react';
import { User, Building2, Bell, Plug, Shield, ChevronRight, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';

const SECTIONS = [
  {
    key: 'profile',
    title: 'Profile',
    description: 'Name, email, and password for your CRM account.',
    icon: User,
  },
  {
    key: 'organization',
    title: 'Organization',
    description: 'Company details, sales teams, and territories.',
    icon: Building2,
  },
  {
    key: 'notifications',
    title: 'Notifications',
    description: 'Choose which alerts you get for leads and invoices.',
    icon: Bell,
  },
  {
    key: 'integrations',
    title: 'Integrations',
    description: 'Connect email, calendar, and payment providers.',
    icon: Plug,
  },
  {
    key: 'permissions',
    title: 'Roles & Permissions',
    description: 'Control what each teammate can see and edit.',
    icon: Shield,
  },
];

const DEFAULT_SETTINGS = {
  'crm.profile.name': 'CRM User',
  'crm.profile.email': '',
  'crm.profile.owner': 'Sales Team',
  'crm.organization.company': '',
  'crm.organization.territory': '',
  'crm.organization.teamSize': '10-50',
  'crm.notifications.leadAlerts': true,
  'crm.notifications.invoiceAlerts': true,
  'crm.notifications.dailySummary': false,
  'crm.integrations.emailProvider': 'Mailgun',
  'crm.integrations.calendar': 'Google Calendar',
  'crm.integrations.paymentGateway': 'Razorpay',
  'crm.permissions.role': 'CRM Manager',
  'crm.permissions.accessLevel': 'Full',
};

const SECTION_FIELDS: Record<string, Array<{ key: string; label: string; type: 'text' | 'email' | 'checkbox' }>> = {
  profile: [
    { key: 'crm.profile.name', label: 'Full Name', type: 'text' },
    { key: 'crm.profile.email', label: 'Email Address', type: 'email' },
    { key: 'crm.profile.owner', label: 'Account Owner', type: 'text' },
  ],
  organization: [
    { key: 'crm.organization.company', label: 'Company Name', type: 'text' },
    { key: 'crm.organization.territory', label: 'Territory', type: 'text' },
    { key: 'crm.organization.teamSize', label: 'Team Size', type: 'text' },
  ],
  notifications: [
    { key: 'crm.notifications.leadAlerts', label: 'Lead Alerts', type: 'checkbox' },
    { key: 'crm.notifications.invoiceAlerts', label: 'Invoice Alerts', type: 'checkbox' },
    { key: 'crm.notifications.dailySummary', label: 'Daily Summary Email', type: 'checkbox' },
  ],
  integrations: [
    { key: 'crm.integrations.emailProvider', label: 'Email Provider', type: 'text' },
    { key: 'crm.integrations.calendar', label: 'Calendar Sync', type: 'text' },
    { key: 'crm.integrations.paymentGateway', label: 'Payment Provider', type: 'text' },
  ],
  permissions: [
    { key: 'crm.permissions.role', label: 'Role Name', type: 'text' },
    { key: 'crm.permissions.accessLevel', label: 'Access Level', type: 'text' },
  ],
};

const CRMSettings: React.FC = () => {
  const [activeSection, setActiveSection] = useState('profile');
  const [settings, setSettings] = useState<Record<string, any>>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await api.get('/crm-settings');
        const fetchedSettings: Record<string, any> = { ...DEFAULT_SETTINGS };
        if (Array.isArray(res.data.data)) {
          res.data.data.forEach((item: any) => {
            if (item.key) fetchedSettings[item.key] = item.value;
          });
        }
        setSettings(fetchedSettings);
      } catch (err: any) {
        console.error('Failed to load CRM settings:', err);
        toast.error(err?.response?.data?.message || 'Failed to load CRM settings');
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleChange = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);

    try {
      const payload = Object.entries(settings).map(([key, value]) => ({
        key,
        value,
        category: 'crm',
        type: typeof value,
      }));

      await api.put('/crm-settings', { settings: payload });
      toast.success('CRM settings saved successfully');
    } catch (err: any) {
      console.error('Failed to save CRM settings:', err);
      toast.error(err?.response?.data?.message || 'Failed to save CRM settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader size={48} />;

  const activeSectionMeta = SECTIONS.find((section) => section.key === activeSection) || SECTIONS[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">CRM Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Configure CRM-specific behavior for leads, billing, notifications, and integrations.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[280px_minmax(0,1fr)] gap-6">
        <aside className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="text-slate-900 font-semibold mb-3">CRM Settings</div>
            <div className="space-y-2">
              {SECTIONS.map((section) => {
                const Icon = section.icon;
                const isActive = section.key === activeSection;
                return (
                  <button
                    key={section.key}
                    onClick={() => setActiveSection(section.key)}
                    className={`w-full flex items-start gap-3 p-3 rounded-2xl text-left transition ${
                      isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${isActive ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium">{section.title}</div>
                      <div className="text-sm text-slate-500">{section.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <section className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">{activeSectionMeta.title}</h2>
                <p className="text-sm text-slate-500">{activeSectionMeta.description}</p>
              </div>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>

            <form className="mt-6 space-y-5">
              {SECTION_FIELDS[activeSection].map((field) => {
                const value = settings[field.key];
                return (
                  <div key={field.key}>
                    <label className="block text-sm font-medium text-slate-700 mb-2">{field.label}</label>
                    {field.type === 'checkbox' ? (
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(value)}
                          onChange={(e) => handleChange(field.key, e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-sm text-slate-600">Enabled</span>
                      </label>
                    ) : (
                      <input
                        type={field.type}
                        value={value ?? ''}
                        onChange={(e) => handleChange(field.key, e.target.value)}
                        className="input-field w-full"
                      />
                    )}
                  </div>
                );
              })}
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CRMSettings;
