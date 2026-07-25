const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/reportController');

router.get('/summary', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getSummary);
router.get('/attendance', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getAttendanceReport);
router.get('/leave', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getLeaveReport);
router.get('/payroll', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getPayrollReport);
router.get('/departments', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getDepartmentList);

module.exports = router;