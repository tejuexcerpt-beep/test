const { Onboarding, Employee } = require('../models');

const defaultTasks = [
  { title: 'Submit ID & address proof', category: 'documentation' },
  { title: 'Sign offer letter & contract', category: 'documentation' },
  { title: 'Bank account details submission', category: 'hr' },
  { title: 'Laptop & equipment allocation', category: 'it_setup' },
  { title: 'Email & system access setup', category: 'it_setup' },
  { title: 'Orientation session', category: 'training' },
  { title: 'Meet reporting manager', category: 'hr' },
  { title: 'Company policy acknowledgment', category: 'compliance' },
];

// GET /api/hr/onboarding
exports.getOnboardings = async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = {};
    if (status) query.status = status;

    let onboardings = await Onboarding.find(query)
      .populate({
        path: 'employeeId',
        select: 'employeeId department designation joiningDate userId',
        populate: { path: 'userId', select: 'firstName lastName email' },
      })
      .sort('-createdAt')
      .lean();

    if (search) {
      const s = search.toLowerCase();
      onboardings = onboardings.filter((o) => {
        const name = o.employeeId?.userId ? `${o.employeeId.userId.firstName} ${o.employeeId.userId.lastName}`.toLowerCase() : '';
        return name.includes(s);
      });
    }

    const data = onboardings.map((o) => {
      const total = o.tasks.length;
      const completed = o.tasks.filter((t) => t.status === 'completed').length;
      return { ...o, progress: total ? Math.round((completed / total) * 100) : 0 };
    });

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/onboarding/employees-without
// Employees who don't yet have an onboarding record (for the "start onboarding" dropdown)
exports.getEmployeesWithoutOnboarding = async (req, res) => {
  try {
    const onboardedIds = await Onboarding.distinct('employeeId');
    const employees = await Employee.find({ _id: { $nin: onboardedIds } })
      .populate('userId', 'firstName lastName email')
      .select('employeeId department designation userId')
      .lean();
    res.json({ success: true, data: employees });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/onboarding  { employeeId, startDate }
exports.createOnboarding = async (req, res) => {
  try {
    const { employeeId, startDate } = req.body;
    if (!employeeId) return res.status(400).json({ success: false, message: 'employeeId is required' });

    const existing = await Onboarding.findOne({ employeeId });
    if (existing) return res.status(400).json({ success: false, message: 'Onboarding already started for this employee' });

    const onboarding = await Onboarding.create({
      employeeId,
      startDate: startDate || new Date(),
      tasks: defaultTasks,
      tenantId: req.user.tenantId,
    });

    res.status(201).json({ success: true, data: onboarding });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/onboarding/:id/tasks/:taskId  { status }
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const onboarding = await Onboarding.findById(req.params.id);
    if (!onboarding) return res.status(404).json({ success: false, message: 'Onboarding record not found' });

    const task = onboarding.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    task.status = status;
    task.completedAt = status === 'completed' ? new Date() : null;

    const allDone = onboarding.tasks.every((t) => t.status === 'completed');
    onboarding.status = allDone ? 'completed' : 'in_progress';

    await onboarding.save();
    res.json({ success: true, data: onboarding });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/onboarding/:id/tasks  { title, description, category, dueDate }
exports.addTask = async (req, res) => {
  try {
    const onboarding = await Onboarding.findById(req.params.id);
    if (!onboarding) return res.status(404).json({ success: false, message: 'Onboarding record not found' });

    const { title, description, category, dueDate } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Task title is required' });

    onboarding.tasks.push({ title, description, category: category || 'other', dueDate: dueDate || null });
    onboarding.status = 'in_progress';
    await onboarding.save();

    res.status(201).json({ success: true, data: onboarding });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/hr/onboarding/:id
exports.deleteOnboarding = async (req, res) => {
  try {
    const onboarding = await Onboarding.findByIdAndDelete(req.params.id);
    if (!onboarding) return res.status(404).json({ success: false, message: 'Onboarding record not found' });
    res.json({ success: true, message: 'Onboarding record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};