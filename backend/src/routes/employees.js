const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/employeeController');

router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getEmployees);
router.get('/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getEmployee);
router.post('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.createEmployee);
router.put('/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateEmployee);
router.delete('/:id', protect, authorize('super_admin', 'sub_admin'), ctrl.deleteEmployee);

module.exports = router;
