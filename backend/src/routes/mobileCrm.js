const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mobileCrmController');
const { protect, authorize } = require('../middleware/auth');

const ALLOWED = ['crm', 'super_admin', 'sub_admin'];

router.get('/overview',       protect, authorize(...ALLOWED), ctrl.getOverview);
router.get('/devices',        protect, authorize(...ALLOWED), ctrl.getDevices);
router.get('/notifications',  protect, authorize(...ALLOWED), ctrl.getNotifications);
router.post('/notifications/send', protect, authorize(...ALLOWED), ctrl.sendNotification);

module.exports = router;
