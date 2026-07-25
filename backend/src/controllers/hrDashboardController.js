const { Employee, Attendance, Leave, Payroll, Department } = require('../models');

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

// GET /api/hr/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const today = startOfDay(new Date());
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalEmployees, activeEmployees, presentToday, absentToday, onLeaveToday,
      pendingLeaveRequests, newEmployeesThisMonth, departmentCounts, payrollThisMonth,
      recentLeaves,
    ] = await Promise.all([
      Employee.countDocuments({}),
      Employee.countDocuments({ status: 'active' }),
      Attendance.countDocuments({ date: today, status: { $in: ['present', 'late', 'work_from_home'] } }),
      Attendance.countDocuments({ date: today, status: 'absent' }),
      Attendance.countDocuments({ date: today, status: 'on_leave' }),
      Leave.countDocuments({ status: 'pending' }),
      Employee.countDocuments({ joiningDate: { $gte: monthStart } }),
      Employee.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Payroll.aggregate([
        { $match: { month: now.getMonth() + 1, year: now.getFullYear() } },
        { $group: { _id: null, totalNet: { $sum: '$netSalary' }, totalGross: { $sum: '$grossSalary' }, count: { $sum: 1 } } },
      ]),
      Leave.find({ status: 'pending' })
  .populate({ path: 'employeeId', select: 'employeeId department designation', populate: { path: 'userId', select: 'firstName lastName avatar' } })
  .sort('-createdAt').limit(5).lean(),
    ]);

    // Employee growth over last 6 months
    const growthMonths = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const next = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      // eslint-disable-next-line no-await-in-loop
      const count = await Employee.countDocuments({ joiningDate: { $lt: next } });
      growthMonths.push({ month: d.toLocaleString('default', { month: 'short' }), count });
    }

    // Attendance trend for current month (last 14 days for compactness)
    const attendanceTrend = await Attendance.aggregate([
      { $match: { date: { $gte: monthStart } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late', 'work_from_home']] }, 1, 0] } }, absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } } } },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      data: {
        cards: {
          totalEmployees, activeEmployees, presentToday, absentToday, onLeaveToday,
          pendingLeaveRequests, newEmployeesThisMonth,
          interviewsToday: 0, // wire up once Recruitment module is added
        },
        payrollSummary: payrollThisMonth[0] || { totalNet: 0, totalGross: 0, count: 0 },
        charts: {
          employeeGrowth: growthMonths,
          departmentDistribution: departmentCounts.map((d) => ({ department: d._id || 'Unassigned', count: d.count })),
          attendanceTrend,
        },
        recentLeaveRequests: recentLeaves,
      },
    });
  } catch (err) {
    console.error('HR Dashboard Error:', err);
    res.status(500).json({ success: false, message: err.message, stack: err.stack });
  }
};
