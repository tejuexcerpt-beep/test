const { Settings } = require('../models');

const defaultSettings = [
  { key: 'hr.working_hours_start', value: '09:00', category: 'hr', description: 'Standard working day start time' },
  { key: 'hr.working_hours_end', value: '18:00', category: 'hr', description: 'Standard working day end time' },
  { key: 'hr.working_days_per_week', value: 5, type: 'number', category: 'hr', description: 'Working days per week' },
  { key: 'hr.late_grace_minutes', value: 10, type: 'number', category: 'hr', description: 'Grace period (minutes) before marking attendance as late' },
  { key: 'hr.casual_leave_annual', value: 12, type: 'number', category: 'hr', description: 'Casual leave days allotted per year' },
  { key: 'hr.sick_leave_annual', value: 6, type: 'number', category: 'hr', description: 'Sick leave days allotted per year' },
  { key: 'hr.earned_leave_annual', value: 0, type: 'number', category: 'hr', description: 'Earned leave days allotted per year' },
  { key: 'hr.probation_period_months', value: 3, type: 'number', category: 'hr', description: 'Default probation period in months' },
  { key: 'hr.payroll_cutoff_day', value: 25, type: 'number', category: 'hr', description: 'Day of month payroll is generated' },
  { key: 'hr.notify_on_leave_request', value: true, type: 'boolean', category: 'hr', description: 'Notify HR when a leave request is submitted' },
];

// GET /api/hr/settings
// Returns all hr.* settings, seeding defaults on first access
exports.getSettings = async (req, res) => {
  try {
    const existingKeys = await Settings.distinct('key', { category: 'hr' });
    const missing = defaultSettings.filter((d) => !existingKeys.includes(d.key));
    if (missing.length) {
      await Settings.insertMany(missing.map((m) => ({ ...m, type: m.type || (typeof m.value === 'boolean' ? 'boolean' : typeof m.value === 'number' ? 'number' : 'string') })));
    }

    const settings = await Settings.find({ category: 'hr' }).sort('key').lean();
    res.json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/settings/:key   { value }
exports.updateSetting = async (req, res) => {
  try {
    const { value } = req.body;
    const setting = await Settings.findOneAndUpdate(
      { key: req.params.key, category: 'hr' },
      { value },
      { new: true },
    );
    if (!setting) return res.status(404).json({ success: false, message: 'Setting not found' });
    res.json({ success: true, data: setting });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/settings  (bulk save)  { settings: [{ key, value }] }
exports.bulkUpdateSettings = async (req, res) => {
  try {
    const { settings } = req.body;
    if (!Array.isArray(settings)) return res.status(400).json({ success: false, message: 'settings array is required' });

    await Promise.all(
      settings.map((s) => Settings.findOneAndUpdate({ key: s.key, category: 'hr' }, { value: s.value }, { upsert: false })),
    );

    const updated = await Settings.find({ category: 'hr' }).sort('key').lean();
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};