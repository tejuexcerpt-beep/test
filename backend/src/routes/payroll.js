const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/payrollController');

router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getPayrolls);
router.post('/generate', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.generatePayroll);
router.put('/:id/mark-paid', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.markPaid);
router.get('/:id/payslip', protect, ctrl.downloadPayslip);

module.exports = router;
