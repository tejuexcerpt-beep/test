const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/crmSettingsController');

router.get('/', protect, authorize('crm', 'super_admin', 'sub_admin'), ctrl.getCrmSettings);
router.put('/', protect, authorize('crm', 'super_admin', 'sub_admin'), ctrl.updateCrmSettings);

module.exports = router;
