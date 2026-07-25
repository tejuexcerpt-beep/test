const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/attendanceController');

router.get('/summary', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getMonthlySummary);
router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getAttendance);
router.post('/check-in', protect, ctrl.checkIn);
router.post('/check-out', protect, ctrl.checkOut);
router.post('/mark', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.markAttendance);

module.exports = router;
