const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/aiEngineController');
const { protect, authorize } = require('../middleware/auth');

const ALLOWED = ['crm', 'super_admin', 'sub_admin'];

router.get('/data',    protect, authorize(...ALLOWED), ctrl.getAIData);
router.post('/search', protect, authorize(...ALLOWED), ctrl.search);
router.post('/chat',   protect, authorize(...ALLOWED), ctrl.chat);

module.exports = router;
