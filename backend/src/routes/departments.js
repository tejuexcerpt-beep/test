const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/departmentController');

router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getDepartments);
router.post('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.createDepartment);
router.put('/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateDepartment);
router.delete('/:id', protect, authorize('super_admin', 'sub_admin'), ctrl.deleteDepartment);

module.exports = router;
