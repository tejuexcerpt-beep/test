const { Employee, Attendance, Leave, Payroll, Department } = require('../models');

// GET /api/hr/reports/summary?from=&to=&department=
exports.getSummary = async (req, res) => {
  try {
    const { from, to, department } = req.query;
    const dateFilter = {};
    if (from) dateFilter.$gte = new Date(from);
    if (to) dateFilter.$lte = new Date(to);

    const empQuery = { status: { $ne: 'resigned' } };
    if (department) empQuery.department = department;

    const employees = await Employee.find(empQuery).select('_id').lean();
    const employeeIds = employees.map((e) => e._id);

    const attMatch = { employeeId: { $in: employeeIds } };
    if (Object.keys(dateFilter).length) attMatch.date = dateFilter;

    const leaveMatch = { employeeId: { $in: employeeIds } };
    if (Object.keys(dateFilter).length) leaveMatch.startDate = dateFilter;

    const [
      totalEmployees,
      attendanceBreakdown,
      leaveBreakdown,
      payrollAgg,
      departmentBreakdown,
    ] = await Promise.all([
      Employee.countDocuments(empQuery),
      Attendance.aggregate([
        { $match: attMatch },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Leave.aggregate([
        { $match: leaveMatch },
        { $group: { _id: '$status', count: { $sum: 1 }, totalDays: { $sum: '$days' } } },
      ]),
      Payroll.aggregate([
        { $match: { employeeId: { $in: employeeIds } } },
        { $group: { _id: null, totalNet: { $sum: '$netSalary' }, totalGross: { $sum: '$grossSalary' }, count: { $sum: 1 } } },
      ]),
      Employee.aggregate([
        { $match: empQuery },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $project: { _id: 0, department: '$_id', count: 1 } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalEmployees,
        attendanceBreakdown,
        leaveBreakdown,
        payrollSummary: {
          totalNet: payrollAgg[0]?.totalNet || 0,
          totalGross: payrollAgg[0]?.totalGross || 0,
          count: payrollAgg[0]?.count || 0,
        },
        departmentBreakdown,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/reports/attendance?from=&to=&department=&employeeId=
exports.getAttendanceReport = async (req, res) => {
  try {
    const { from, to, department, employeeId } = req.query;
    const empQuery = {};
    if (department) empQuery.department = department;
    if (employeeId) empQuery._id = employeeId;

    const employees = await Employee.find(empQuery).select('_id').lean();
    const employeeIds = employees.map((e) => e._id);

    const match = { employeeId: { $in: employeeIds } };
    if (from || to) {
      match.date = {};
      if (from) match.date.$gte = new Date(from);
      if (to) match.date.$lte = new Date(to);
    }

    const records = await Attendance.find(match)
      .populate({ path: 'employeeId', select: 'employeeId department userId', populate: { path: 'userId', select: 'firstName lastName' } })
      .sort('-date')
      .lean();

    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/reports/leave?from=&to=&status=&department=
exports.getLeaveReport = async (req, res) => {
  try {
    const { from, to, status, department } = req.query;
    const empQuery = {};
    if (department) empQuery.department = department;

    const employees = await Employee.find(empQuery).select('_id').lean();
    const employeeIds = employees.map((e) => e._id);

    const match = { employeeId: { $in: employeeIds } };
    if (status) match.status = status;
    if (from || to) {
      match.startDate = {};
      if (from) match.startDate.$gte = new Date(from);
      if (to) match.startDate.$lte = new Date(to);
    }

    const records = await Leave.find(match)
      .populate({ path: 'employeeId', select: 'employeeId department userId', populate: { path: 'userId', select: 'firstName lastName' } })
      .sort('-startDate')
      .lean();

    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/reports/payroll?month=&year=&department=
exports.getPayrollReport = async (req, res) => {
  try {
    const { month, year, department } = req.query;
    const empQuery = {};
    if (department) empQuery.department = department;

    const employees = await Employee.find(empQuery).select('_id').lean();
    const employeeIds = employees.map((e) => e._id);

    const match = { employeeId: { $in: employeeIds } };
    if (month) match.month = Number(month);
    if (year) match.year = Number(year);

    const records = await Payroll.find(match)
      .populate({ path: 'employeeId', select: 'employeeId department userId', populate: { path: 'userId', select: 'firstName lastName' } })
      .sort('-year -month')
      .lean();

    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/reports/departments
// Convenience endpoint to populate department filter dropdowns
exports.getDepartmentList = async (req, res) => {
  try {
    const departments = await Department.find({ isDeleted: false }).select('name').sort('name').lean();
    res.json({ success: true, data: departments.map((d) => d.name) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};