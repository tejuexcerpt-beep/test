const { Job, Candidate, InterviewSchedule } = require('../models');

// ============ JOBS ============

// GET /api/hr/recruitment/jobs
exports.getJobs = async (req, res) => {
  try {
    const { status, department, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (department) query.department = department;
    if (search) query.title = { $regex: search, $options: 'i' };

    const jobs = await Job.find(query).sort('-createdAt').lean();
    const jobIds = jobs.map((j) => j._id);
    const counts = await Candidate.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: '$jobId', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
    const data = jobs.map((j) => ({ ...j, applicantsCount: countMap[String(j._id)] || 0 }));

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/recruitment/jobs/:id
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).lean();
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/recruitment/jobs
exports.createJob = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Job title is required' });

    const job = await Job.create({ ...req.body, createdBy: req.user._id, tenantId: req.user.tenantId });
    res.status(201).json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/recruitment/jobs/:id
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/hr/recruitment/jobs/:id
exports.deleteJob = async (req, res) => {
  try {
    const candidateCount = await Candidate.countDocuments({ jobId: req.params.id });
    if (candidateCount > 0) {
      return res.status(400).json({ success: false, message: `Cannot delete: ${candidateCount} candidate(s) linked to this job` });
    }
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============ CANDIDATES ============

// GET /api/hr/recruitment/candidates
exports.getCandidates = async (req, res) => {
  try {
    const { jobId, stage, search } = req.query;
    const query = {};
    if (jobId) query.jobId = jobId;
    if (stage) query.stage = stage;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } },
      ];
    }

    const candidates = await Candidate.find(query).populate('jobId', 'title department').sort('-appliedDate').lean();
    res.json({ success: true, data: candidates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/recruitment/candidates/:id
exports.getCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id).populate('jobId', 'title department').lean();
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/recruitment/candidates
exports.createCandidate = async (req, res) => {
  try {
    const { jobId, name, email } = req.body;
    if (!jobId || !name || !email) {
      return res.status(400).json({ success: false, message: 'jobId, name and email are required' });
    }
    const candidate = await Candidate.create({ ...req.body, tenantId: req.user.tenantId });
    res.status(201).json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/recruitment/candidates/:id
exports.updateCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/recruitment/candidates/:id/stage   { stage, rejectionReason? }
exports.updateCandidateStage = async (req, res) => {
  try {
    const { stage, rejectionReason } = req.body;
    const validStages = ['Applied', 'Screening', 'Interview', 'Technical Test', 'Offer', 'Hired', 'Rejected'];
    if (!validStages.includes(stage)) {
      return res.status(400).json({ success: false, message: 'Invalid stage' });
    }
    const update = { stage };
    if (stage === 'Rejected' && rejectionReason) update.rejectionReason = rejectionReason;

    const candidate = await Candidate.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/hr/recruitment/candidates/:id
exports.deleteCandidate = async (req, res) => {
  try {
    await InterviewSchedule.deleteMany({ candidateId: req.params.id });
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });
    res.json({ success: true, message: 'Candidate deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============ INTERVIEWS ============

// GET /api/hr/recruitment/interviews?upcoming=true
exports.getInterviews = async (req, res) => {
  try {
    const { upcoming, status, candidateId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (candidateId) query.candidateId = candidateId;
    if (upcoming === 'true') {
      query.scheduledAt = { $gte: new Date() };
      query.status = 'scheduled';
    }

    const interviews = await InterviewSchedule.find(query)
      .populate('candidateId', 'name email')
      .populate('jobId', 'title')
      .populate('interviewerId', 'firstName lastName')
      .sort('scheduledAt')
      .lean();

    res.json({ success: true, data: interviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/recruitment/interviews
exports.scheduleInterview = async (req, res) => {
  try {
    const { candidateId, scheduledAt } = req.body;
    if (!candidateId || !scheduledAt) {
      return res.status(400).json({ success: false, message: 'candidateId and scheduledAt are required' });
    }

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });

    const interview = await InterviewSchedule.create({
      ...req.body,
      jobId: req.body.jobId || candidate.jobId,
      tenantId: req.user.tenantId,
    });

    if (candidate.stage === 'Applied' || candidate.stage === 'Screening') {
      candidate.stage = 'Interview';
      await candidate.save();
    }

    res.status(201).json({ success: true, data: interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/recruitment/interviews/:id
exports.updateInterview = async (req, res) => {
  try {
    const interview = await InterviewSchedule.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, data: interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/hr/recruitment/interviews/:id
exports.deleteInterview = async (req, res) => {
  try {
    const interview = await InterviewSchedule.findByIdAndDelete(req.params.id);
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, message: 'Interview cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};