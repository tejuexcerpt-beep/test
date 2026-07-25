const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/recruitmentController');

// Jobs
router.get('/jobs', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getJobs);
router.get('/jobs/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getJob);
router.post('/jobs', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.createJob);
router.put('/jobs/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateJob);
router.delete('/jobs/:id', protect, authorize('super_admin', 'sub_admin'), ctrl.deleteJob);

// Candidates
router.get('/candidates', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getCandidates);
router.get('/candidates/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getCandidate);
router.post('/candidates', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.createCandidate);
router.put('/candidates/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateCandidate);
router.put('/candidates/:id/stage', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateCandidateStage);
router.delete('/candidates/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.deleteCandidate);

// Interviews
router.get('/interviews', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.getInterviews);
router.post('/interviews', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.scheduleInterview);
router.put('/interviews/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.updateInterview);
router.delete('/interviews/:id', protect, authorize('super_admin', 'sub_admin', 'hr'), ctrl.deleteInterview);

module.exports = router;