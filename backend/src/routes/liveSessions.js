const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

const modelMap = {
  ads: 'Ad', categories: 'Category', roles: 'Role', permissions: 'Permission',
  audit: 'AuditLog', hr: 'Employee', crm: 'Lead', telecaller: 'Lead',
  partner: null, liveSessions: 'LiveSession', forum: 'ForumPost', tickets: 'Ticket',
  coupons: 'Coupon', tenants: 'Tenant', reports: null, settings: 'Settings',
  dashboard: null, enrollments: 'Enrollment', assessments: 'Assessment'
};

const getModel = (name) => {
  try {
    if (!name) return null;
    const models = require('../models');
    if (models[name]) return models[name];
    if (name === 'Course') return require('../models/Course');
    if (name === 'User') return require('../models/User');
    return null;
  } catch { return null; }
};

router.get('/', protect, async (req, res) => {
  try {
    const Model = getModel(modelMap['liveSessions']);
    if (!Model) return res.json({ success: true, data: [], message: 'Module available' });
    const { page=1, limit=20, search, status } = req.query;
    const query = {};
    if (status) query.status = status;
    const [data, total] = await Promise.all([
      Model.find(query).sort('-createdAt').skip((Number(page)-1)*Number(limit)).limit(Number(limit)).lean(),
      Model.countDocuments(query)
    ]);
    res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total/Number(limit)) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const Model = getModel(modelMap['liveSessions']);
    if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
    const item = await Model.findById(req.params.id).lean();
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const Model = getModel(modelMap['liveSessions']);
    if (!Model) return res.status(400).json({ success: false, message: 'Not implemented' });
    const item = await Model.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const Model = getModel(modelMap['liveSessions']);
    if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/:id', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const Model = getModel(modelMap['liveSessions']);
    if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
    await Model.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
