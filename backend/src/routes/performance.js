const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/performanceController');

router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getReviews);
router.get('/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getReview);
router.post('/', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.createReview);
router.put('/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateReview);
router.post('/:id/goals', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.addGoal);
router.put('/:id/goals/:goalId', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateGoal);
router.delete('/:id', protect, authorize('super_admin', 'sub_admin'), ctrl.deleteReview);

module.exports = router;