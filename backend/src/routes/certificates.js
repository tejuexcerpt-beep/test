const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/certificateController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, ctrl.getCertificates);
router.get('/verify/:certId', ctrl.verifyCertificate);
router.post('/issue', protect, authorize('super_admin', 'sub_admin'), ctrl.issueCertificate);
router.put('/:id/revoke', protect, authorize('super_admin'), ctrl.revokeCertificate);
router.post('/templates', protect, authorize('super_admin', 'sub_admin'), ctrl.createTemplate);
router.get('/templates', protect, ctrl.getTemplates);

module.exports = router;
