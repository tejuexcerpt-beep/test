const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { Assessment, Submission, Enrollment } = require('../models');

router.get('/', protect, async (req, res) => {
  try {
    const { courseId, type } = req.query;
    const query = {};
    if (courseId) query.courseId = courseId;
    if (type) query.type = type;
    if (req.user.role === 'student') query.status = 'published';
    const data = await Assessment.find(query).sort('-createdAt');
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) return res.status(404).json({ success: false, message: 'Not found' });
    // Hide correct answers for students taking the test
    if (req.user.role === 'student') {
      const data = assessment.toObject();
      data.questions = data.questions.map(q => ({ ...q, correctAnswer: undefined, options: q.options?.map(o => ({ text: o.text })) }));
      return res.json({ success: true, data });
    }
    res.json({ success: true, data: assessment });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protect, authorize('super_admin', 'sub_admin', 'instructor'), async (req, res) => {
  try {
    const assessment = await Assessment.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: assessment });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/:id', protect, authorize('super_admin', 'sub_admin', 'instructor'), async (req, res) => {
  try {
    const assessment = await Assessment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: assessment });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Submit assessment attempt - auto grading for MCQ
router.post('/:id/submit', protect, async (req, res) => {
  try {
    const { answers, timeTaken, startedAt } = req.body;
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) return res.status(404).json({ success: false, message: 'Assessment not found' });

    const attemptCount = await Submission.countDocuments({ userId: req.user._id, assessmentId: assessment._id });
    if (attemptCount >= assessment.attemptLimit) {
      return res.status(400).json({ success: false, message: 'Attempt limit reached.' });
    }

    let score = 0, totalMarks = 0;
    const gradedAnswers = answers.map(ans => {
      const question = assessment.questions.id(ans.questionId);
      totalMarks += question?.marks || 0;
      let isCorrect = false, marksObtained = 0;
      if (question && question.type === 'mcq') {
        const correctOption = question.options.find(o => o.isCorrect);
        isCorrect = correctOption && correctOption.text === ans.answer;
        marksObtained = isCorrect ? question.marks : (assessment.negativeMarking ? -assessment.negativeMarkValue : 0);
      } else if (question && question.type === 'true_false') {
        isCorrect = question.correctAnswer === ans.answer;
        marksObtained = isCorrect ? question.marks : 0;
      }
      score += marksObtained;
      return { ...ans, isCorrect, marksObtained };
    });

    const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
    const passed = percentage >= assessment.passingMarks;

    const submission = await Submission.create({
      userId: req.user._id, assessmentId: assessment._id, courseId: assessment.courseId,
      answers: gradedAnswers, score, percentage, passed, timeTaken, startedAt,
      submittedAt: new Date(), attemptNumber: attemptCount + 1, status: 'graded',
    });

    res.json({ success: true, message: 'Assessment submitted.', data: submission });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/:id/submissions', protect, async (req, res) => {
  try {
    const query = { assessmentId: req.params.id };
    if (req.user.role === 'student') query.userId = req.user._id;
    const submissions = await Submission.find(query).populate('userId', 'firstName lastName').sort('-submittedAt');
    res.json({ success: true, data: submissions });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/submissions/:id/grade', protect, authorize('super_admin', 'sub_admin', 'instructor'), async (req, res) => {
  try {
    const { score, feedback } = req.body;
    const submission = await Submission.findByIdAndUpdate(req.params.id, {
      score, feedback, status: 'graded', gradedBy: req.user._id, gradedAt: new Date(),
    }, { new: true });
    res.json({ success: true, data: submission });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
