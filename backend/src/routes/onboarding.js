const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/onboardingController');

router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getOnboardings);
router.get('/employees-without', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getEmployeesWithoutOnboarding);
router.post('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.createOnboarding);
router.put('/:id/tasks/:taskId', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateTaskStatus);
router.post('/:id/tasks', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.addTask);
router.delete('/:id', protect, authorize('super_admin', 'sub_admin'), ctrl.deleteOnboarding);

module.exports = router;