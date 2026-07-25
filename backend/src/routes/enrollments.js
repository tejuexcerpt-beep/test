const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { Enrollment } = require('../models');

router.get('/', protect, async (req, res) => {
  try {
    const { page=1, limit=20, courseId, status } = req.query;
    const query = {};
    if (req.user.role === 'student') query.userId = req.user._id;
    if (courseId) query.courseId = courseId;
    if (status) query.status = status;
    const [data, total] = await Promise.all([
      Enrollment.find(query).populate('userId', 'firstName lastName email avatar').populate('courseId', 'title thumbnail price').sort('-createdAt').skip((page-1)*limit).limit(Number(limit)),
      Enrollment.countDocuments(query)
    ]);
    res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total/limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/my-courses', protect, async (req, res) => {
  try {
    const data = await Enrollment.find({ userId: req.user._id }).populate('courseId').sort('-lastAccessedAt');
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id/approve', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const enrollment = await Enrollment.findByIdAndUpdate(req.params.id, { status: 'active', approvedBy: req.user._id }, { new: true });
    res.json({ success: true, data: enrollment });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/:id', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    await Enrollment.findByIdAndUpdate(req.params.id, { status: 'dropped' });
    res.json({ success: true, message: 'Enrollment dropped' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
