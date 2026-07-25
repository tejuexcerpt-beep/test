const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/create-order',    protect, ctrl.createOrder);
router.post('/verify',          protect, ctrl.verifyPayment);
router.post('/webhook', express.raw({ type: 'application/json' }), ctrl.webhook);
router.get('/summary',          protect, authorize('super_admin', 'sub_admin', 'crm'), ctrl.getSummary);
router.get('/',                 protect, ctrl.getPayments);
router.put('/:id',              protect, authorize('super_admin', 'sub_admin', 'crm'), ctrl.updatePayment);
router.delete('/:id',           protect, authorize('super_admin', 'sub_admin', 'crm'), ctrl.deletePayment);
router.post('/refund-request',  protect, ctrl.requestRefund);

module.exports = router;
