const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/hrSettingsController');

router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getSettings);
router.put('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.bulkUpdateSettings);
router.put('/:key', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateSetting);

module.exports = router;