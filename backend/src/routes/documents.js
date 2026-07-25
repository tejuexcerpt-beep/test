  const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { uploaders } = require('../middleware/upload');
const ctrl = require('../controllers/documentController');

router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getDocuments);
router.post('/', protect, authorize('super_admin', 'sub_admin', 'hr'), uploaders.hr.single('file'), ctrl.uploadDocument);
router.put('/:id/verify', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.verifyDocument);
router.put('/:id/unverify', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.unverifyDocument);
router.delete('/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.deleteDocument);

module.exports = router;