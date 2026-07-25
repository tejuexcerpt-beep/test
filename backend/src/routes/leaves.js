const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/leaveController');

router.get('/', protect, ctrl.getLeaves);
router.post('/', protect, ctrl.applyLeave);
router.put('/:id/approve', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.approveLeave);
router.put('/:id/reject', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.rejectLeave);
router.put('/:id/cancel', protect, ctrl.cancelLeave);

module.exports = router;
