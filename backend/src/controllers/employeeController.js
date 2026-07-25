const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { Employee, Department, AuditLog } = require('../models');

// Generate next employee ID like EMP0001
const nextEmployeeId = async () => {
  const last = await Employee.findOne().sort('-createdAt').select('employeeId').lean();
  if (!last || !last.employeeId) return 'EMP0001';
  const num = parseInt(last.employeeId.replace(/\D/g, ''), 10) || 0;
  return `EMP${String(num + 1).padStart(4, '0')}`;
};

// GET /api/hr/employees
exports.getEmployees = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', department, status, employmentType } = req.query;
    const query = {};
    if (department) query.department = department;
    if (status) query.status = status;
    if (employmentType) query.employmentType = employmentType;

    let userFilter = {};
    if (search) {
      userFilter = {
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      };
    }

    let employeeIdsFromSearch = null;
    if (search) {
      const matchedUsers = await User.find(userFilter).select('_id').lean();
      employeeIdsFromSearch = matchedUsers.map((u) => u._id);
      query.$or = [
        { employeeId: { $regex: search, $options: 'i' } },
        { userId: { $in: employeeIdsFromSearch } },
      ];
    }

    const [data, total] = await Promise.all([
      Employee.find(query)
        .populate('userId', 'firstName lastName email phone avatar status')
        .populate('reportingManager', 'firstName lastName')
        .sort('-createdAt')
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
      Employee.countDocuments(query),
    ]);

    res.json({
      success: true,
      data,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) || 1 },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/employees/:id
exports.getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('userId', 'firstName lastName email phone avatar status')
      .populate('reportingManager', 'firstName lastName');
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/employees
exports.createEmployee = async (req, res) => {
  try {
    const {
      firstName, lastName, email, phone, password,
      department, designation, employmentType, joiningDate,
      reportingManager, branch, salary, bankDetails, status,
    } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({ success: false, message: 'firstName, lastName and email are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists' });
    }

    const tempPassword = password || `Welcome@${Math.floor(1000 + Math.random() * 9000)}`;
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const user = await User.create({
      firstName, lastName, email: email.toLowerCase(), phone,
      password: hashedPassword,
      role: 'hr',
      panel: 'hr',
      department, designation, branch,
      status: 'active',
    });

    const employee = await Employee.create({
      userId: user._id,
      employeeId: await nextEmployeeId(),
      department,
      designation,
      employmentType: employmentType || 'full_time',
      joiningDate: joiningDate || new Date(),
      reportingManager: reportingManager || null,
      branch,
      salary: salary || {},
      bankDetails: bankDetails || {},
      status: status || 'active',
      tenantId: req.user.tenantId,
    });

    await AuditLog.create({
      userId: req.user._id, userName: req.user.fullName || `${req.user.firstName} ${req.user.lastName}`,
      userEmail: req.user.email, action: 'create employee', module: 'hr', resourceId: employee._id.toString(),
      resourceType: 'Employee', ip: req.ip, result: 'success',
    });

    const populated = await Employee.findById(employee._id).populate('userId', 'firstName lastName email phone');
    res.status(201).json({ success: true, data: populated, tempPassword: password ? undefined : tempPassword });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/employees/:id
exports.updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    const {
      firstName, lastName, phone, department, designation, employmentType,
      joiningDate, reportingManager, branch, salary, bankDetails, status, leaveBalance,
    } = req.body;

    // Sync basic profile fields on User
    if (firstName || lastName || phone || department || designation) {
      await User.findByIdAndUpdate(employee.userId, {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(phone && { phone }),
        ...(department && { department }),
        ...(designation && { designation }),
      });
    }

    Object.assign(employee, {
      ...(department && { department }),
      ...(designation && { designation }),
      ...(employmentType && { employmentType }),
      ...(joiningDate && { joiningDate }),
      ...(reportingManager !== undefined && { reportingManager }),
      ...(branch && { branch }),
      ...(status && { status }),
      ...(salary && { salary: { ...employee.salary, ...salary } }),
      ...(bankDetails && { bankDetails: { ...employee.bankDetails, ...bankDetails } }),
      ...(leaveBalance && { leaveBalance: { ...employee.leaveBalance, ...leaveBalance } }),
    });

    if (status === 'resigned' || status === 'terminated') {
      employee.exitDate = employee.exitDate || new Date();
    }

    await employee.save();
    const populated = await Employee.findById(employee._id).populate('userId', 'firstName lastName email phone');
    res.json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/hr/employees/:id  (soft delete by default, ?hard=true for permanent)
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    if (req.query.hard === 'true') {
      await Employee.findByIdAndDelete(req.params.id);
      await User.findByIdAndUpdate(employee.userId, { status: 'suspended' });
      return res.json({ success: true, message: 'Employee permanently deleted' });
    }

    employee.status = 'terminated';
    employee.exitDate = new Date();
    await employee.save();
    await User.findByIdAndUpdate(employee.userId, { status: 'inactive' });

    res.json({ success: true, message: 'Employee deactivated', data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
