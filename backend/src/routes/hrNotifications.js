const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/hrNotificationController');

router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getSentNotifications);
router.get('/employees', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getTargetEmployees);
router.post('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.sendNotification);
router.delete('/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.deleteNotification);

module.exports = router;