const { Leave, Employee, Attendance } = require('../models');

const daysBetween = (start, end) => Math.round((new Date(end) - new Date(start)) / 86400000) + 1;

// GET /api/hr/leaves?status=&employeeId=
exports.getLeaves = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, employeeId, leaveType } = req.query;
    const query = {};
    if (status) query.status = status;
    if (employeeId) query.employeeId = employeeId;
    if (leaveType) query.leaveType = leaveType;

    const [data, total] = await Promise.all([
      Leave.find(query)
        .populate({ path: 'employeeId', select: 'employeeId department designation leaveBalance', populate: { path: 'userId', select: 'firstName lastName avatar' } })
        .populate('approvedBy', 'firstName lastName')
        .sort('-createdAt')
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
      Leave.countDocuments(query),
    ]);

    res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) || 1 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/leaves  (apply for leave)
exports.applyLeave = async (req, res) => {
  try {
    const { employeeId, leaveType, startDate, endDate, reason } = req.body;
    if (!employeeId || !leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ success: false, message: 'employeeId, leaveType, startDate, endDate and reason are required' });
    }

    const employee = await Employee.findById(employeeId);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    const days = daysBetween(startDate, endDate);
    if (days <= 0) return res.status(400).json({ success: false, message: 'Invalid date range' });

    if (leaveType !== 'loss_of_pay') {
      const available = employee.leaveBalance?.[leaveType] ?? 0;
      if (available < days) {
        return res.status(400).json({ success: false, message: `Insufficient ${leaveType} leave balance. Available: ${available}, requested: ${days}` });
      }
    }

    const leave = await Leave.create({
      employeeId, userId: employee.userId, leaveType, startDate, endDate, days, reason,
      tenantId: req.user.tenantId,
    });

    const populated = await Leave.findById(leave._id).populate({ path: 'employeeId', populate: { path: 'userId', select: 'firstName lastName' } });
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/leaves/:id/approve
exports.approveLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: 'Leave request not found' });
    if (leave.status !== 'pending') return res.status(400).json({ success: false, message: `Leave already ${leave.status}` });

    const employee = await Employee.findById(leave.employeeId);

    if (leave.leaveType !== 'loss_of_pay') {
      if ((employee.leaveBalance[leave.leaveType] || 0) < leave.days) {
        return res.status(400).json({ success: false, message: 'Insufficient leave balance to approve' });
      }
      employee.leaveBalance[leave.leaveType] -= leave.days;
      await employee.save();
    }

    leave.status = 'approved';
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    await leave.save();

    // Mark attendance as on_leave for each day in range
    const cur = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    while (cur <= end) {
      const day = new Date(cur); day.setHours(0, 0, 0, 0);
      await Attendance.findOneAndUpdate(
        { employeeId: leave.employeeId, date: day },
        { employeeId: leave.employeeId, userId: leave.userId, date: day, status: 'on_leave', markedBy: req.user._id, tenantId: req.user.tenantId },
        { upsert: true, setDefaultsOnInsert: true }
      );
      cur.setDate(cur.getDate() + 1);
    }

    res.json({ success: true, data: leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/leaves/:id/reject  { rejectionReason }
exports.rejectLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: 'Leave request not found' });
    if (leave.status !== 'pending') return res.status(400).json({ success: false, message: `Leave already ${leave.status}` });

    leave.status = 'rejected';
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    leave.rejectionReason = req.body.rejectionReason || 'Not specified';
    await leave.save();

    res.json({ success: true, data: leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/leaves/:id/cancel  (employee withdraws a pending request)
exports.cancelLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: 'Leave request not found' });
    if (leave.status !== 'pending') return res.status(400).json({ success: false, message: 'Only pending requests can be cancelled' });
    leave.status = 'cancelled';
    await leave.save();
    res.json({ success: true, data: leave });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
