const { PerformanceReview } = require('../models');

// GET /api/hr/performance
exports.getReviews = async (req, res) => {
  try {
    const { employeeId, status, cycle } = req.query;
    const query = {};
    if (employeeId) query.employeeId = employeeId;
    if (status) query.status = status;
    if (cycle) query.reviewCycle = cycle;

    const reviews = await PerformanceReview.find(query)
      .populate({
        path: 'employeeId',
        select: 'employeeId department designation userId',
        populate: { path: 'userId', select: 'firstName lastName' },
      })
      .populate('reviewerId', 'firstName lastName')
      .sort('-reviewDate')
      .lean();

    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/performance/:id
exports.getReview = async (req, res) => {
  try {
    const review = await PerformanceReview.findById(req.params.id)
      .populate({
        path: 'employeeId',
        select: 'employeeId department designation userId',
        populate: { path: 'userId', select: 'firstName lastName' },
      })
      .populate('reviewerId', 'firstName lastName')
      .lean();
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/performance  { employeeId, reviewCycle, goals: [{title, description, weight}] }
exports.createReview = async (req, res) => {
  try {
    const { employeeId, reviewCycle, goals } = req.body;
    if (!employeeId || !reviewCycle) {
      return res.status(400).json({ success: false, message: 'employeeId and reviewCycle are required' });
    }

    const existing = await PerformanceReview.findOne({ employeeId, reviewCycle });
    if (existing) return res.status(400).json({ success: false, message: 'A review for this cycle already exists for this employee' });

    const review = await PerformanceReview.create({
      employeeId,
      reviewCycle,
      goals: Array.isArray(goals) ? goals : [],
      reviewerId: req.user._id,
      tenantId: req.user.tenantId,
    });

    res.status(201).json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/performance/:id  { overallRating, strengths, improvements, reviewerComments, status }
exports.updateReview = async (req, res) => {
  try {
    const { overallRating, strengths, improvements, reviewerComments, status } = req.body;
    const review = await PerformanceReview.findByIdAndUpdate(
      req.params.id,
      { overallRating, strengths, improvements, reviewerComments, status },
      { new: true, runValidators: true },
    );
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/performance/:id/goals  { title, description, weight }
exports.addGoal = async (req, res) => {
  try {
    const review = await PerformanceReview.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    const { title, description, weight } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Goal title is required' });

    review.goals.push({ title, description, weight: weight || 0 });
    await review.save();
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/performance/:id/goals/:goalId  { status, rating }
exports.updateGoal = async (req, res) => {
  try {
    const review = await PerformanceReview.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    const goal = review.goals.id(req.params.goalId);
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    const { status, rating } = req.body;
    if (status) goal.status = status;
    if (rating !== undefined) goal.rating = rating;

    await review.save();
    res.json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/hr/performance/:id
exports.deleteReview = async (req, res) => {
  try {
    const review = await PerformanceReview.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};