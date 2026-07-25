const { Settings } = require('../models');

exports.getCrmSettings = async (req, res) => {
  try {
    console.log('GET /api/crm-settings called by:', req.user ? req.user._id || req.user.email : 'unauthenticated');
    const settings = await Settings.find({ category: 'crm' }).lean();
    res.json({ success: true, data: settings });
  } catch (err) {
    console.error('Error fetching CRM settings:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCrmSettings = async (req, res) => {
  try {
    console.log('PUT /api/crm-settings called by:', req.user ? req.user._id || req.user.email : 'unauthenticated');
    const { settings } = req.body;
    if (!Array.isArray(settings)) {
      return res.status(400).json({ success: false, message: 'Settings must be an array' });
    }

    const operations = settings.map((item) => {
      if (!item.key) return null;
      return {
        updateOne: {
          filter: { key: item.key, category: 'crm' },
          update: { $set: { value: item.value, type: item.type || typeof item.value, description: item.description || '', category: 'crm' } },
          upsert: true,
        },
      };
    }).filter(Boolean);

    if (operations.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid settings provided' });
    }

    await Settings.bulkWrite(operations);
    const updatedSettings = await Settings.find({ category: 'crm' }).lean();
    res.json({ success: true, data: updatedSettings });
  } catch (err) {
    console.error('Error saving CRM settings:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
