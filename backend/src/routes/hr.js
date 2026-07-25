const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const { Employee, Leave, Attendance, Payroll, AuditLog, Notification } = require('../models');

// ============================================
// EMPLOYEE MANAGEMENT ROUTES
// ============================================

// GET /api/hr/employees - Get all employees
router.get('/employees', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, search, department, status, employmentType, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const query = {};
    
    if (department) query.department = department;
    if (status) query.status = status;
    if (employmentType) query.employmentType = employmentType;
    
    if (search) {
      const users = await User.find({
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      const userIds = users.map(u => u._id);
      query.userId = { $in: userIds };
    }
    
    const skip = (page - 1) * limit;
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const [employees, total] = await Promise.all([
      Employee.find(query)
        .populate('userId', 'firstName lastName email phone avatar status role')
        .populate('reportingManager', 'firstName lastName email avatar')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Employee.countDocuments(query)
    ]);
    
    // Get stats
    const [totalEmployees, activeEmployees, onLeave, departmentStats] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'active' }),
      Employee.countDocuments({ status: 'on_leave' }),
      Employee.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);
    
    res.json({
      success: true,
      data: employees,
      stats: {
        total: totalEmployees,
        active: activeEmployees,
        onLeave: onLeave,
        departments: departmentStats
      },
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error fetching employees:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/hr/employees/:id - Get single employee
router.get('/employees/:id', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('userId', 'firstName lastName email phone avatar status role')
      .populate('reportingManager', 'firstName lastName email avatar');
    
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    
    res.json({ success: true, data: employee });
  } catch (err) {
    console.error('Error fetching employee:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/hr/employees - Create new employee
router.post('/employees', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const { 
      userId, 
      department, 
      designation, 
      joiningDate, 
      employmentType, 
      salary, 
      bankDetails, 
      reportingManager 
    } = req.body;

    // Validate userId
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'userId is required' 
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Check if employee already exists
    const existing = await Employee.findOne({ userId });
    if (existing) {
      return res.status(400).json({ 
        success: false, 
        message: 'Employee already exists for this user' 
      });
    }

    // Generate employee ID
    const count = await Employee.countDocuments();
    const employeeId = `EMP-${String(count + 1).padStart(4, '0')}`;

    // Validate enum values
    const validDepartments = [
      'Engineering', 'Human Resources', 'Finance', 'Marketing', 
      'Sales', 'Operations', 'IT', 'Legal', 'Product', 
      'Design', 'Quality Assurance', 'Admin'
    ];
    
    const validDesignations = [
      'CEO', 'CTO', 'CFO', 'VP', 'Director', 'Manager', 
      'Team Lead', 'Senior Engineer', 'Engineer', 'Junior Engineer', 
      'Intern', 'Associate', 'Analyst', 'Specialist'
    ];
    
    const validEmploymentTypes = ['full_time', 'part_time', 'contract', 'intern', 'consultant'];

    // Set default or validate values
    const finalDepartment = department && validDepartments.includes(department) 
      ? department 
      : 'Engineering';
    
    const finalDesignation = designation && validDesignations.includes(designation) 
      ? designation 
      : 'Engineer';
    
    const finalEmploymentType = employmentType && validEmploymentTypes.includes(employmentType) 
      ? employmentType 
      : 'full_time';

    // Build employee data with defaults
    const employeeData = {
      userId,
      employeeId,
      department: finalDepartment,
      designation: finalDesignation,
      joiningDate: joiningDate ? new Date(joiningDate) : new Date(),
      employmentType: finalEmploymentType,
      status: 'active',
      tenantId: req.user.tenantId,
      salary: {
        basic: 0,
        hra: 0,
        da: 0,
        specialAllowance: 0,
        pf: 0,
        esi: 0,
        tds: 0,
        grossSalary: 0,
        netSalary: 0,
        ctc: 0,
      },
      bankDetails: {
        accountName: '',
        accountNumber: '',
        ifscCode: '',
        bankName: '',
        branchName: '',
      },
      leaveBalance: {
        casual: 12,
        sick: 6,
        earned: 0,
        maternity: 0,
        paternity: 0,
        compensatory: 0,
      },
    };

    // Override salary if provided
    if (salary) {
      const basic = Number(salary.basic) || 0;
      const hra = Number(salary.hra) || 0;
      const da = Number(salary.da) || 0;
      const specialAllowance = Number(salary.specialAllowance) || 0;
      const grossSalary = basic + hra + da + specialAllowance;
      
      employeeData.salary = {
        basic,
        hra,
        da,
        specialAllowance,
        pf: 0,
        esi: 0,
        tds: 0,
        grossSalary,
        netSalary: grossSalary,
        ctc: grossSalary,
      };
    }

    // Override bank details if provided
    if (bankDetails) {
      employeeData.bankDetails = {
        accountName: bankDetails.accountName || '',
        accountNumber: bankDetails.accountNumber || '',
        ifscCode: bankDetails.ifscCode || '',
        bankName: bankDetails.bankName || '',
        branchName: bankDetails.branchName || '',
      };
    }

    // Add reporting manager if provided
    if (reportingManager) {
      employeeData.reportingManager = reportingManager;
    }

    const employee = await Employee.create(employeeData);

    // Update user panel if needed
    if (user.role === 'student') {
      await User.findByIdAndUpdate(userId, { 
        panel: 'sub-user' 
      });
    }

    // Create audit log
    await AuditLog.create({
      userId: req.user._id,
      action: 'create_employee',
      module: 'hr',
      resourceId: employee._id,
      result: 'success',
      ip: req.ip,
    });

    // Send notification
    await Notification.create({
      userId: userId,
      title: '🎉 Welcome to the Team!',
      message: `You have been added as an employee. Employee ID: ${employeeId}`,
      type: 'success',
      link: `/hr/profile/${employee._id}`,
    });

    // Populate and return
    const populatedEmployee = await Employee.findById(employee._id)
      .populate('userId', 'firstName lastName email phone avatar status role')
      .populate('reportingManager', 'firstName lastName email avatar');

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: populatedEmployee
    });
  } catch (err) {
    console.error('Error creating employee:', err);
    
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: err.message
    });
  }
});

// PUT /api/hr/employees/:id - Update employee
router.put('/employees/:id', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    
    const allowedFields = [
      'department', 'designation', 'grade', 'joiningDate', 'confirmationDate',
      'probationEndDate', 'employmentType', 'reportingManager', 'branch',
      'costCenter', 'salary', 'bankDetails', 'leaveBalance', 'status',
      'exitDate', 'exitReason'
    ];
    
    const updates = {};
    allowedFields.forEach(f => {
      if (req.body[f] !== undefined) {
        updates[f] = req.body[f];
      }
    });
    
    const updated = await Employee.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate('userId', 'firstName lastName email avatar');
    
    await AuditLog.create({
      userId: req.user._id,
      action: 'update_employee',
      module: 'hr',
      resourceId: employee._id,
      result: 'success',
      ip: req.ip,
    });
    
    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: updated
    });
  } catch (err) {
    console.error('Error updating employee:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/hr/employees/:id - Soft delete employee
router.delete('/employees/:id', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, {
      status: 'terminated',
      exitDate: new Date(),
      exitReason: req.body.reason || 'Terminated'
    }, { new: true });
    
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    
    await AuditLog.create({
      userId: req.user._id,
      action: 'delete_employee',
      module: 'hr',
      resourceId: employee._id,
      result: 'success',
      ip: req.ip,
    });
    
    res.json({
      success: true,
      message: 'Employee terminated successfully',
      data: employee
    });
  } catch (err) {
    console.error('Error deleting employee:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// ATTENDANCE MANAGEMENT ROUTES
// ============================================

// GET /api/hr/attendance - Get attendance
router.get('/attendance', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { year, month, employeeId } = req.query;
    const query = {};
    
    if (employeeId) query.employeeId = employeeId;
    if (year && month) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      query.date = { $gte: startDate, $lte: endDate };
    }
    
    const attendances = await Attendance.find(query)
      .populate('userId', 'firstName lastName email')
      .populate('employeeId', 'employeeId department')
      .sort('-date')
      .lean();
    
    // Get stats
    const stats = await Attendance.aggregate([
      { $match: query },
      { $group: { 
          _id: '$status', 
          count: { $sum: 1 } 
        } 
      }
    ]);
    
    const statsMap = {};
    stats.forEach(s => { statsMap[s._id] = s.count; });
    
    res.json({
      success: true,
      data: attendances,
      stats: {
        present: statsMap.present || 0,
        absent: statsMap.absent || 0,
        halfDay: statsMap.half_day || 0,
        leave: statsMap.leave || 0,
        holiday: statsMap.holiday || 0,
        weekOff: statsMap.week_off || 0,
        total: attendances.length
      }
    });
  } catch (err) {
    console.error('Error fetching attendance:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/hr/attendance - Mark attendance
router.post('/attendance', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const { userId, date, status, checkIn, checkOut, notes } = req.body;
    
    const employee = await Employee.findOne({ userId });
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    
    const attendance = await Attendance.create({
      employeeId: employee._id,
      userId,
      date: new Date(date),
      status,
      checkIn: checkIn ? new Date(checkIn) : null,
      checkOut: checkOut ? new Date(checkOut) : null,
      notes,
      tenantId: req.user.tenantId,
    });
    
    await AuditLog.create({
      userId: req.user._id,
      action: 'mark_attendance',
      module: 'hr',
      resourceId: attendance._id,
      result: 'success',
      ip: req.ip,
    });
    
    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      data: attendance
    });
  } catch (err) {
    console.error('Error marking attendance:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// LEAVE MANAGEMENT ROUTES
// ============================================

// GET /api/hr/leaves - Get all leaves
router.get('/leaves', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status, type, employeeId, dateFrom, dateTo, search } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (type) query.type = type;
    if (employeeId) query.employeeId = employeeId;
    if (dateFrom) query.startDate = { $gte: new Date(dateFrom) };
    if (dateTo) query.endDate = { $lte: new Date(dateTo) };
    
    if (search) {
      const users = await User.find({
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      query.userId = { $in: users.map(u => u._id) };
    }
    
    const skip = (page - 1) * limit;
    
    const [leaves, total] = await Promise.all([
      Leave.find(query)
        .populate('userId', 'firstName lastName email avatar')
        .populate('employeeId', 'employeeId department designation')
        .populate('approvedBy', 'firstName lastName')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Leave.countDocuments(query)
    ]);
    
    // Get stats
    const [pending, approved, rejected] = await Promise.all([
      Leave.countDocuments({ status: 'pending' }),
      Leave.countDocuments({ status: 'approved' }),
      Leave.countDocuments({ status: 'rejected' })
    ]);
    
    res.json({
      success: true,
      data: leaves,
      stats: { pending, approved, rejected, total: await Leave.countDocuments() },
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error fetching leaves:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/hr/leaves - Create leave request
router.post('/leaves', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { userId, type, startDate, endDate, reason } = req.body;
    
    const employee = await Employee.findOne({ userId });
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found for this user' });
    }
    
    // Calculate days
    const start = new Date(startDate);
    const end = new Date(endDate);
    let days = 0;
    let current = new Date(start);
    while (current <= end) {
      const day = current.getDay();
      if (day !== 0 && day !== 6) {
        days++;
      }
      current.setDate(current.getDate() + 1);
    }
    
    // Check leave balance
    const leaveTypeMap = {
      'casual': 'casual',
      'sick': 'sick',
      'earned': 'earned',
      'maternity': 'maternity',
      'paternity': 'paternity',
      'compensatory': 'compensatory'
    };
    
    const balanceKey = leaveTypeMap[type];
    if (balanceKey && balanceKey !== 'unpaid') {
      const balance = employee.leaveBalance[balanceKey] || 0;
      if (balance < days) {
        return res.status(400).json({
          success: false,
          message: `Insufficient ${type} leave balance. Available: ${balance}, Requested: ${days}`
        });
      }
    }
    
    const leave = await Leave.create({
      employeeId: employee._id,
      userId,
      type,
      startDate: start,
      endDate: end,
      days,
      reason,
      tenantId: req.user.tenantId,
    });
    
    // Notify employee
    await Notification.create({
      userId: userId,
      title: '📝 Leave Request Submitted',
      message: `Your ${type} leave request for ${days} days has been submitted.`,
      type: 'info',
      link: `/hr/leaves/${leave._id}`,
    });
    
    // Notify HR
    const hrUsers = await User.find({ role: 'hr' }).select('_id');
    for (const hr of hrUsers) {
      await Notification.create({
        userId: hr._id,
        title: '📝 New Leave Request',
        message: `${employee.fullName || 'Employee'} has requested ${type} leave for ${days} days.`,
        type: 'info',
        link: `/hr/leaves/${leave._id}`,
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: leave
    });
  } catch (err) {
    console.error('Error creating leave:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/hr/leaves/:id/status - Update leave status
router.put('/leaves/:id/status', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const { status, rejectedReason } = req.body;
    const leave = await Leave.findById(req.params.id).populate('employeeId');
    
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }
    
    leave.status = status;
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    
    if (status === 'rejected') {
      leave.rejectedReason = rejectedReason || 'No reason provided';
    }
    
    await leave.save();
    
    // Update leave balance if approved
    if (status === 'approved') {
      const employee = await Employee.findById(leave.employeeId);
      if (employee && leave.type !== 'unpaid') {
        const leaveTypes = {
          'casual': 'casual',
          'sick': 'sick',
          'earned': 'earned',
          'maternity': 'maternity',
          'paternity': 'paternity',
          'compensatory': 'compensatory'
        };
        const balanceKey = leaveTypes[leave.type];
        if (balanceKey && employee.leaveBalance[balanceKey] !== undefined) {
          employee.leaveBalance[balanceKey] -= leave.days;
          await employee.save();
        }
      }
    }
    
    // Notify employee
    await Notification.create({
      userId: leave.userId,
      title: `📝 Leave ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your ${leave.type} leave request has been ${status}.${status === 'rejected' ? ` Reason: ${rejectedReason || 'No reason provided'}` : ''}`,
      type: status === 'approved' ? 'success' : 'error',
      link: `/hr/leaves/${leave._id}`,
    });
    
    res.json({
      success: true,
      message: `Leave ${status} successfully`,
      data: leave
    });
  } catch (err) {
    console.error('Error updating leave status:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// PAYROLL MANAGEMENT ROUTES
// ============================================

// GET /api/hr/payrolls - Get all payrolls
router.get('/payrolls', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status, month, year } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (month) query.month = month;
    if (year) query.year = Number(year);
    
    const skip = (page - 1) * limit;
    
    const [payrolls, total] = await Promise.all([
      Payroll.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('employeeId', 'employeeId department designation')
        .sort('-year -month')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Payroll.countDocuments(query)
    ]);
    
    // Get stats
    const stats = await Payroll.aggregate([
      { $match: query },
      { $group: {
          _id: null,
          total: { $sum: 1 },
          draft: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
          processed: { $sum: { $cond: [{ $eq: ['$status', 'processed'] }, 1, 0] } },
          paid: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
          totalAmount: { $sum: '$netPay' }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: payrolls,
      stats: stats[0] || { total: 0, draft: 0, processed: 0, paid: 0, totalAmount: 0 },
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error fetching payrolls:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/hr/payrolls/generate - Generate payroll
router.post('/payrolls/generate', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const { month, year, employees } = req.body;
    
    // Get all active employees or specific ones
    const employeeQuery = employees && employees.length > 0 
      ? { userId: { $in: employees } } 
      : { status: 'active' };
    
    const employeeList = await Employee.find(employeeQuery).populate('userId');
    
    const payrolls = [];
    for (const emp of employeeList) {
      // Check if payroll already exists
      const existing = await Payroll.findOne({
        employeeId: emp._id,
        month,
        year
      });
      
      if (existing) continue;
      
      // Calculate salary
      const salary = emp.salary || { basic: 0, hra: 0, da: 0, specialAllowance: 0, pf: 0, esi: 0, tds: 0 };
      const grossEarnings = (salary.basic || 0) + (salary.hra || 0) + (salary.da || 0) + (salary.specialAllowance || 0);
      const totalDeductions = (salary.pf || 0) + (salary.esi || 0) + (salary.tds || 0);
      const netPay = grossEarnings - totalDeductions;
      
      const payroll = await Payroll.create({
        employeeId: emp._id,
        userId: emp.userId._id,
        month,
        year: Number(year),
        basic: salary.basic || 0,
        hra: salary.hra || 0,
        da: salary.da || 0,
        specialAllowance: salary.specialAllowance || 0,
        pf: salary.pf || 0,
        esi: salary.esi || 0,
        tds: salary.tds || 0,
        grossEarnings,
        totalDeductions,
        netPay,
        status: 'draft',
        tenantId: req.user.tenantId,
      });
      
      payrolls.push(payroll);
    }
    
    await AuditLog.create({
      userId: req.user._id,
      action: 'generate_payroll',
      module: 'hr',
      result: 'success',
      ip: req.ip,
    });
    
    res.status(201).json({
      success: true,
      message: `Payroll generated for ${payrolls.length} employees`,
      data: payrolls
    });
  } catch (err) {
    console.error('Error generating payroll:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/hr/payrolls/:id/status - Update payroll status
router.put('/payrolls/:id/status', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const payroll = await Payroll.findById(req.params.id);
    
    if (!payroll) {
      return res.status(404).json({ success: false, message: 'Payroll not found' });
    }
    
    payroll.status = status;
    if (status === 'processed') {
      payroll.processedAt = new Date();
      payroll.processedBy = req.user._id;
    } else if (status === 'paid') {
      payroll.paidAt = new Date();
    }
    
    await payroll.save();
    
    // Notify employee
    await Notification.create({
      userId: payroll.userId,
      title: '💰 Payroll Updated',
      message: `Your payroll for ${payroll.month} ${payroll.year} has been ${status}.`,
      type: 'info',
      link: `/hr/payrolls/${payroll._id}`,
    });
    
    res.json({
      success: true,
      message: `Payroll ${status} successfully`,
      data: payroll
    });
  } catch (err) {
    console.error('Error updating payroll status:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// RECRUITMENT ROUTES
// ============================================

// GET /api/hr/recruitment/jobs - Get all jobs
router.get('/recruitment/jobs', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    // Sample jobs data (will be replaced with Job model)
    const jobs = [
      {
        _id: 'job-1',
        title: 'Senior Software Engineer',
        department: 'Engineering',
        location: 'Bangalore',
        employmentType: 'full_time',
        experience: '5-8 years',
        salaryRange: '₹20L - ₹30L',
        description: 'Looking for experienced software engineer with strong Node.js and React skills.',
        requirements: ['Node.js', 'React', 'MongoDB', 'AWS'],
        benefits: ['Health Insurance', 'Flexible Hours', 'Remote Work'],
        status: 'open',
        postedAt: new Date(),
        applications: 45,
        shortlisted: 12,
        hired: 2
      },
      {
        _id: 'job-2',
        title: 'HR Manager',
        department: 'Human Resources',
        location: 'Mumbai',
        employmentType: 'full_time',
        experience: '5-7 years',
        salaryRange: '₹15L - ₹25L',
        description: 'Manage HR operations, recruitment, and employee relations.',
        requirements: ['HR Management', 'Recruitment', 'Employee Relations', 'HR Policies'],
        benefits: ['Health Insurance', 'Performance Bonus'],
        status: 'open',
        postedAt: new Date(),
        applications: 30,
        shortlisted: 8,
        hired: 1
      }
    ];
    
    res.json({ success: true, data: jobs });
  } catch (err) {
    console.error('Error fetching jobs:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/hr/recruitment/jobs - Create job
router.post('/recruitment/jobs', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    // Placeholder - will be implemented with Job model
    const job = {
      _id: `job-${Date.now()}`,
      ...req.body,
      postedAt: new Date(),
      applications: 0,
      shortlisted: 0,
      hired: 0
    };
    
    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: job
    });
  } catch (err) {
    console.error('Error creating job:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/hr/recruitment/candidates - Get all candidates
router.get('/recruitment/candidates', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    // Sample candidates data
    const candidates = [
      {
        _id: 'cand-1',
        name: 'Rahul Sharma',
        email: 'rahul@example.com',
        phone: '9876543210',
        jobId: 'job-1',
        stage: 'interview',
        appliedAt: new Date(),
        experience: '6 years',
        skills: ['Node.js', 'React', 'AWS', 'Docker'],
        resume: '/uploads/resume1.pdf',
        notes: 'Strong technical skills, good communication',
        status: 'active'
      },
      {
        _id: 'cand-2',
        name: 'Priya Patel',
        email: 'priya@example.com',
        phone: '9876543211',
        jobId: 'job-2',
        stage: 'shortlisted',
        appliedAt: new Date(),
        experience: '4 years',
        skills: ['HR Management', 'Recruitment', 'Employee Relations'],
        resume: '/uploads/resume2.pdf',
        notes: 'Excellent communication, good experience',
        status: 'active'
      }
    ];
    
    res.json({ success: true, data: candidates });
  } catch (err) {
    console.error('Error fetching candidates:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/hr/recruitment/candidates - Add candidate
router.post('/recruitment/candidates', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const candidate = {
      _id: `cand-${Date.now()}`,
      ...req.body,
      appliedAt: new Date(),
      status: 'active'
    };
    
    res.status(201).json({
      success: true,
      message: 'Candidate added successfully',
      data: candidate
    });
  } catch (err) {
    console.error('Error adding candidate:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/hr/recruitment/candidates/:id/stage - Update candidate stage
router.put('/recruitment/candidates/:id/stage', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const { stage } = req.body;
    res.json({
      success: true,
      message: 'Candidate stage updated',
      data: { _id: req.params.id, stage }
    });
  } catch (err) {
    console.error('Error updating candidate stage:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// PERFORMANCE MANAGEMENT ROUTES
// ============================================

// GET /api/hr/performance/reviews - Get all reviews
router.get('/performance/reviews', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    // Sample reviews data
    const reviews = [
      {
        _id: 'rev-1',
        employeeId: { _id: 'emp-1', employeeId: 'EMP-0001', department: 'Engineering', designation: 'Senior Engineer' },
        userId: { _id: 'user-1', firstName: 'John', lastName: 'Doe', email: 'john@example.com' },
        reviewerId: { _id: 'user-2', firstName: 'Jane', lastName: 'Smith' },
        title: 'Q1 Performance Review',
        type: 'quarterly',
        period: 'Jan-Mar 2024',
        criteria: [
          { name: 'Quality of Work', rating: 4, comments: 'Excellent quality' },
          { name: 'Productivity', rating: 5, comments: 'Very productive' },
          { name: 'Communication', rating: 4, comments: 'Good communication' },
          { name: 'Teamwork', rating: 5, comments: 'Great team player' }
        ],
        overallRating: 4.5,
        strengths: ['Technical skills', 'Leadership'],
        weaknesses: ['Public speaking'],
        status: 'completed',
        submittedAt: new Date(),
        reviewedAt: new Date(),
        createdAt: new Date()
      }
    ];
    
    const stats = {
      total: 10,
      pending: 3,
      inProgress: 2,
      completed: 5,
      averageRating: 4.2
    };
    
    res.json({
      success: true,
      data: reviews,
      stats,
      pagination: { total: 1, page: 1, limit: 20, pages: 1 }
    });
  } catch (err) {
    console.error('Error fetching reviews:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/hr/performance/reviews - Create review
router.post('/performance/reviews', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const review = {
      _id: `rev-${Date.now()}`,
      ...req.body,
      createdAt: new Date(),
      status: 'pending'
    };
    
    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: review
    });
  } catch (err) {
    console.error('Error creating review:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// TRAINING MANAGEMENT ROUTES
// ============================================

// GET /api/hr/trainings - Get all trainings
router.get('/trainings', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    // Sample trainings data
    const trainings = [
      {
        _id: 'train-1',
        title: 'Advanced VLSI Design',
        type: 'technical',
        department: 'Engineering',
        description: 'Learn advanced VLSI design techniques with hands-on practice.',
        startDate: new Date('2024-02-01'),
        endDate: new Date('2024-02-05'),
        duration: '5 days',
        trainer: 'Dr. Sharma',
        location: 'Virtual',
        capacity: 20,
        enrolled: 15,
        completed: 10,
        status: 'active',
        createdAt: new Date()
      },
      {
        _id: 'train-2',
        title: 'Leadership Skills',
        type: 'leadership',
        department: 'Human Resources',
        description: 'Develop essential leadership skills for managers.',
        startDate: new Date('2024-03-01'),
        endDate: new Date('2024-03-02'),
        duration: '2 days',
        trainer: 'Ms. Gupta',
        location: 'Conference Room',
        capacity: 15,
        enrolled: 12,
        completed: 0,
        status: 'scheduled',
        createdAt: new Date()
      }
    ];
    
    const stats = {
      total: 5,
      active: 2,
      completed: 2,
      upcoming: 1,
      enrolled: 27
    };
    
    res.json({
      success: true,
      data: trainings,
      stats,
      pagination: { total: 2, page: 1, limit: 20, pages: 1 }
    });
  } catch (err) {
    console.error('Error fetching trainings:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/hr/trainings - Create training
router.post('/trainings', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const training = {
      _id: `train-${Date.now()}`,
      ...req.body,
      createdAt: new Date(),
      enrolled: 0,
      completed: 0
    };
    
    res.status(201).json({
      success: true,
      message: 'Training created successfully',
      data: training
    });
  } catch (err) {
    console.error('Error creating training:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// HR REPORTS ROUTES
// ============================================

// GET /api/hr/reports - Get HR reports
router.get('/reports', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { type = 'department', range = 'month' } = req.query;
    
    // Department distribution
    const departmentStats = await Employee.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Status distribution
    const statusStats = await Employee.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    // Monthly hiring trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyHires = await Employee.aggregate([
      { $match: { joiningDate: { $gte: sixMonthsAgo } } },
      { $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$joiningDate' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Attrition data
    const attrition = await Employee.aggregate([
      { $match: { status: 'terminated' } },
      { $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$exitDate' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Gender stats (sample data)
    const genderStats = [
      { _id: 'Male', count: 25 },
      { _id: 'Female', count: 15 },
      { _id: 'Other', count: 2 }
    ];
    
    // Age distribution (sample data)
    const ageDistribution = [
      { _id: '20-25', count: 5 },
      { _id: '26-30', count: 10 },
      { _id: '31-35', count: 12 },
      { _id: '36-40', count: 8 },
      { _id: '40+', count: 7 }
    ];
    
    // Salary stats
    const salaryStats = await Employee.aggregate([
      { $match: { status: 'active' } },
      { $group: {
          _id: null,
          total: { $sum: '$salary.ctc' },
          average: { $avg: '$salary.ctc' },
          min: { $min: '$salary.ctc' },
          max: { $max: '$salary.ctc' }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: {
        departmentStats,
        statusStats,
        monthlyHires,
        attrition,
        genderStats,
        ageDistribution,
        salaryStats: salaryStats[0] || { total: 0, average: 0, min: 0, max: 0 }
      }
    });
  } catch (err) {
    console.error('Error generating reports:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// HR DASHBOARD STATS ROUTE
// ============================================

// GET /api/hr/dashboard-stats - HR Dashboard stats
router.get('/dashboard-stats', protect, authorize('hr', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    const [total, active, onLeave, onNotice, newHires, departments, pendingLeaves, pendingPayrolls] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'active' }),
      Employee.countDocuments({ status: 'on_leave' }),
      Employee.countDocuments({ status: 'on_notice' }),
      Employee.countDocuments({
        joiningDate: { $gte: monthStart, $lte: monthEnd }
      }),
      Employee.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Leave.countDocuments({ status: 'pending' }),
      Payroll.countDocuments({ status: 'draft' })
    ]);
    
    // Monthly leave trend
    const leaveTrend = await Leave.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(today.getFullYear(), today.getMonth() - 5, 1) }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Recent activities
    const recentActivities = [];
    
    // Recent leaves
    const recentLeaves = await Leave.find()
      .populate('userId', 'firstName lastName')
      .sort('-createdAt')
      .limit(3)
      .lean();
    
    recentLeaves.forEach(leave => {
      recentActivities.push({
        type: 'leave',
        action: `${leave.status || 'Requested'} leave`,
        user: leave.userId ? `${leave.userId.firstName} ${leave.userId.lastName}` : 'Unknown',
        date: leave.createdAt,
        details: `${leave.type} - ${leave.days} days`
      });
    });
    
    // Recent employees
    const recentEmployees = await Employee.find()
      .populate('userId', 'firstName lastName')
      .sort('-createdAt')
      .limit(3)
      .lean();
    
    recentEmployees.forEach(emp => {
      recentActivities.push({
        type: 'employee',
        action: 'New employee joined',
        user: emp.userId ? `${emp.userId.firstName} ${emp.userId.lastName}` : 'Unknown',
        date: emp.createdAt,
        details: `${emp.department} - ${emp.designation}`
      });
    });
    
    // Sort activities by date
    recentActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    res.json({
      success: true,
      data: {
        stats: {
          total,
          active,
          onLeave,
          onNotice,
          newHires,
          departments: departments.length,
          pendingLeaves,
          pendingPayrolls,
        },
        departmentDistribution: departments,
        leaveTrend,
        recentActivities: recentActivities.slice(0, 6),
      }
    });
  } catch (err) {
    console.error('Error fetching HR dashboard stats:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// HR SETTINGS ROUTES
// ============================================

// GET /api/hr/settings - Get HR settings
router.get('/settings', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    const settings = {
      leaveTypes: [
        { id: 'lt-1', name: 'Casual Leave', defaultDays: 12, color: '#6366f1' },
        { id: 'lt-2', name: 'Sick Leave', defaultDays: 6, color: '#ef4444' },
        { id: 'lt-3', name: 'Earned Leave', defaultDays: 0, color: '#10b981' },
        { id: 'lt-4', name: 'Maternity Leave', defaultDays: 0, color: '#ec4899' },
        { id: 'lt-5', name: 'Paternity Leave', defaultDays: 0, color: '#8b5cf6' },
        { id: 'lt-6', name: 'Compensatory Off', defaultDays: 0, color: '#f59e0b' }
      ],
      departments: ['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales', 'Operations', 'IT', 'Legal', 'Product', 'Design', 'Quality Assurance', 'Admin'],
      designations: ['CEO', 'CTO', 'CFO', 'VP', 'Director', 'Manager', 'Team Lead', 'Senior Engineer', 'Engineer', 'Junior Engineer', 'Intern', 'Associate', 'Analyst', 'Specialist'],
      holidayCalendar: [
        { date: '2024-01-26', name: 'Republic Day', type: 'national' },
        { date: '2024-08-15', name: 'Independence Day', type: 'national' },
        { date: '2024-10-02', name: 'Gandhi Jayanti', type: 'national' }
      ],
      salaryComponents: [
        { name: 'Basic', type: 'earning', default: 0 },
        { name: 'HRA', type: 'earning', default: 0 },
        { name: 'DA', type: 'earning', default: 0 },
        { name: 'Special Allowance', type: 'earning', default: 0 },
        { name: 'PF', type: 'deduction', default: 0 },
        { name: 'ESI', type: 'deduction', default: 0 },
        { name: 'TDS', type: 'deduction', default: 0 }
      ],
      shiftTimings: [
        { name: 'General Shift', start: '09:00', end: '18:00', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] }
      ],
      weekOff: ['Saturday', 'Sunday']
    };
    
    res.json({ success: true, data: settings });
  } catch (err) {
    console.error('Error fetching settings:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/hr/settings - Update HR settings
router.put('/settings', protect, authorize('hr', 'super_admin'), async (req, res) => {
  try {
    // For now, just return success
    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: req.body
    });
  } catch (err) {
    console.error('Error updating settings:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;