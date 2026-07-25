// const express = require('express');
// const router = express.Router();
// const ctrl = require('../controllers/courseController');
// const { protect, authorize, checkPermission, optionalAuth } = require('../middleware/auth');
// const { uploaders } = require('../middleware/upload');

// const courseUpload = uploaders.courses.fields([
//   { name: 'thumbnail', maxCount: 1 }, { name: 'banner', maxCount: 1 },
//   { name: 'coverImage', maxCount: 1 }, { name: 'promoVideo', maxCount: 1 },
// ]);

// router.get('/', optionalAuth, ctrl.getCourses);
// router.get('/:id', optionalAuth, ctrl.getCourseById);
// // router.post('/', protect, authorize('super_admin', 'sub_admin', 'instructor'), courseUpload, ctrl.createCourse);

// router.post('/', protect, authorize('super_admin', 'sub_admin', 'instructor', 'partner'), courseUpload, ctrl.createCourse);
// router.put('/:id', protect, authorize('super_admin', 'sub_admin', 'instructor','partner'), courseUpload, ctrl.updateCourse);
// router.delete('/:id', protect, authorize('super_admin'), ctrl.deleteCourse);
// router.put('/:id/status', protect, authorize('super_admin', 'sub_admin'), ctrl.updateCourseStatus);
// router.get('/:courseId/progress', protect, ctrl.getCourseProgress);
// router.put('/:courseId/lessons/:lessonId/progress', protect, ctrl.updateLessonProgress);
// router.post('/:courseId/review', protect, ctrl.submitReview);
// router.post('/:id/clone', protect, authorize('super_admin', 'sub_admin'), ctrl.cloneCourse);

// module.exports = router;




const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/courseController');
const { protect, authorize, checkPermission, optionalAuth } = require('../middleware/auth');
const { uploaders } = require('../middleware/upload');

const courseUpload = uploaders.courses.any();

router.get('/', optionalAuth, ctrl.getCourses);
router.get('/:id', optionalAuth, ctrl.getCourseById);

router.post('/', protect, authorize('super_admin', 'sub_admin', 'instructor', 'partner'), courseUpload, ctrl.createCourse);
router.put('/:id', protect, authorize('super_admin', 'sub_admin', 'instructor','partner'), courseUpload, ctrl.updateCourse);
router.delete('/:id', protect, authorize('super_admin'), ctrl.deleteCourse);
router.put('/:id/status', protect, authorize('super_admin', 'sub_admin'), ctrl.updateCourseStatus);
router.get('/:courseId/progress', protect, ctrl.getCourseProgress);
router.put('/:courseId/lessons/:lessonId/progress', protect, ctrl.updateLessonProgress);
router.post('/:courseId/review', protect, ctrl.submitReview);
router.post('/:id/clone', protect, authorize('super_admin', 'sub_admin'), ctrl.cloneCourse);

module.exports = router;