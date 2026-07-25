const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { Announcement, Notification } = require('../models');
const User = require('../models/User');

router.get('/', protect, async (req, res) => {
  try {
    const { page=1, limit=20, status } = req.query;
    const query = {};
    if (status) query.status = status;
    if (!['super_admin', 'sub_admin', 'partner'].includes(req.user.role)) {
      query.targetPanels = { $in: ['all', req.user.panel] };
      query.status = 'sent';
    }
    const [data, total] = await Promise.all([
      Announcement.find(query).populate('createdBy', 'firstName lastName').sort('-createdAt').skip((page-1)*limit).limit(Number(limit)),
      Announcement.countDocuments(query)
    ]);
    res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, authorize('super_admin', 'sub_admin', 'partner'), async (req, res) => {
  try {
    const ann = await Announcement.create({ ...req.body, createdBy: req.user._id });
    if (req.body.sendNow) {
      const panels = req.body.targetPanels || ['all'];
      const userQuery = panels.includes('all') ? {} : { panel: { $in: panels } };
      const users = await User.find(userQuery).select('_id');
      const notifications = users.map(u => ({
        userId: u._id, title: ann.title, message: ann.message,
        type: ann.type || 'announcement', announcementId: ann._id,
        link: `/announcements/${ann._id}`
      }));
      await Notification.insertMany(notifications);
      ann.status = 'sent';
      ann.sentAt = new Date();
      ann.sentCount = users.length;
      await ann.save();
      const io = req.app.get('io');
      if (io) {
        panels.forEach(panel => {
          const room = panel === 'all' ? null : `panel_${panel}`;
          if (room) io.to(room).emit('announcement', { title: ann.title, message: ann.message });
          else io.emit('announcement', { title: ann.title, message: ann.message });
        });
      }
    }
    res.status(201).json({ success: true, data: ann });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id', protect, authorize('super_admin', 'sub_admin','partner'), async (req, res) => {
  try {
    const ann = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: ann });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/:id', protect, authorize('super_admin'), async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
