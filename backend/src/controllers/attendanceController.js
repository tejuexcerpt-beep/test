const { Attendance, Employee } = require('../models');

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

// GET /api/hr/attendance?date=&employeeId=&month=&year=
exports.getAttendance = async (req, res) => {
  try {
    const { page = 1, limit = 31, date, employeeId, month, year, status } = req.query;
    const query = {};
    if (employeeId) query.employeeId = employeeId;
    if (status) query.status = status;
    if (date) {
      const d = startOfDay(date);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      query.date = { $gte: d, $lt: next };
    } else if (month && year) {
      const start = new Date(Number(year), Number(month) - 1, 1);
      const end = new Date(Number(year), Number(month), 1);
      query.date = { $gte: start, $lt: end };
    }

    const [data, total] = await Promise.all([
      Attendance.find(query)
        .populate({ path: 'employeeId', select: 'employeeId department designation', populate: { path: 'userId', select: 'firstName lastName avatar' } })
        .sort('-date')
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
      Attendance.countDocuments(query),
    ]);

    res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) || 1 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/attendance/check-in  { employeeId }
exports.checkIn = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const employee = await Employee.findById(employeeId);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    const today = startOfDay(new Date());
    let record = await Attendance.findOne({ employeeId, date: today });
    if (record && record.checkIn) {
      return res.status(400).json({ success: false, message: 'Already checked in today' });
    }

    const now = new Date();
    const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 30);

    if (record) {
      record.checkIn = now;
      record.status = isLate ? 'late' : 'present';
      await record.save();
    } else {
      record = await Attendance.create({
        employeeId, userId: employee.userId, date: today, checkIn: now,
        status: isLate ? 'late' : 'present', markedBy: req.user._id, tenantId: req.user.tenantId,
      });
    }
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/attendance/check-out  { employeeId }
exports.checkOut = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const today = startOfDay(new Date());
    const record = await Attendance.findOne({ employeeId, date: today });
    if (!record || !record.checkIn) {
      return res.status(400).json({ success: false, message: 'No check-in found for today' });
    }
    const now = new Date();
    record.checkOut = now;
    record.workingHours = Math.round(((now - record.checkIn) / 3600000) * 100) / 100;
    if (record.workingHours < 4) record.status = 'half_day';
    await record.save();
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/attendance/mark  (manual marking by HR, supports bulk via array or single)
exports.markAttendance = async (req, res) => {
  try {
    const entries = Array.isArray(req.body) ? req.body : [req.body];
    const results = [];
    for (const entry of entries) {
      const { employeeId, date, status, remarks } = entry;
      const employee = await Employee.findById(employeeId);
      if (!employee) continue;
      const day = startOfDay(date || new Date());
      const record = await Attendance.findOneAndUpdate(
        { employeeId, date: day },
        { employeeId, userId: employee.userId, date: day, status, remarks, markedBy: req.user._id, tenantId: req.user.tenantId },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      results.push(record);
    }
    res.json({ success: true, data: Array.isArray(req.body) ? results : results[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/attendance/summary?month=&year=  -- for dashboard/monthly report
exports.getMonthlySummary = async (req, res) => {
  try {
    const now = new Date();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const year = Number(req.query.year) || now.getFullYear();
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const summary = await Attendance.aggregate([
      { $match: { date: { $gte: start, $lt: end } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const totalEmployees = await Employee.countDocuments({ status: 'active' });
    const today = startOfDay(new Date());
    const [presentToday, absentToday] = await Promise.all([
      Attendance.countDocuments({ date: today, status: { $in: ['present', 'late', 'work_from_home'] } }),
      Attendance.countDocuments({ date: today, status: 'absent' }),
    ]);

    res.json({
      success: true,
      data: {
        month, year, totalEmployees, presentToday, absentToday,
        breakdown: Object.fromEntries(summary.map((s) => [s._id, s.count])),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
