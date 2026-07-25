const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/marketingController');
const { protect, authorize } = require('../middleware/auth');

const ALLOWED = ['crm', 'super_admin', 'sub_admin'];

// ── Campaigns ──────────────────────────────────────────────────────────────────
router.get('/campaigns', protect, authorize(...ALLOWED), ctrl.getCampaigns);
router.get('/campaigns/:id', protect, authorize(...ALLOWED), ctrl.getCampaignById);
router.post('/campaigns', protect, authorize(...ALLOWED), ctrl.createCampaign);
router.put('/campaigns/:id', protect, authorize(...ALLOWED), ctrl.updateCampaign);
router.patch('/campaigns/:id/status', protect, authorize(...ALLOWED), ctrl.updateCampaignStatus);
router.delete('/campaigns/:id', protect, authorize(...ALLOWED), ctrl.deleteCampaign);

// ── Segments ───────────────────────────────────────────────────────────────────
router.get('/segments', protect, authorize(...ALLOWED), ctrl.getSegments);
router.post('/segments', protect, authorize(...ALLOWED), ctrl.createSegment);
router.put('/segments/:id', protect, authorize(...ALLOWED), ctrl.updateSegment);
router.delete('/segments/:id', protect, authorize(...ALLOWED), ctrl.deleteSegment);

// ── Email Templates ────────────────────────────────────────────────────────────
router.get('/templates', protect, authorize(...ALLOWED), ctrl.getTemplates);
router.post('/templates', protect, authorize(...ALLOWED), ctrl.createTemplate);
router.put('/templates/:id', protect, authorize(...ALLOWED), ctrl.updateTemplate);
router.delete('/templates/:id', protect, authorize(...ALLOWED), ctrl.deleteTemplate);

module.exports = router;
