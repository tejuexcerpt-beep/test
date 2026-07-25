const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { Payroll, Employee, Leave } = require('../models');

// Standard Indian payroll approximations - adjust for your compliance needs
const PF_RATE = 0.12; // 12% of basic
const ESI_RATE = 0.0075; // 0.75% of gross (if gross <= 21000)
const PROFESSIONAL_TAX = 200; // flat monthly, varies by state

const calculateSalary = ({ basic = 0, hra = 0, da = 0, specialAllowance = 0, bonus = 0, lopDays = 0, monthDays = 30 }) => {
  const perDay = (basic + hra + da + specialAllowance) / monthDays;
  const lopDeduction = perDay * lopDays;
  const grossSalary = Math.round(basic + hra + da + specialAllowance + bonus - lopDeduction);
  const pf = Math.round(basic * PF_RATE);
  const esi = grossSalary <= 21000 ? Math.round(grossSalary * ESI_RATE) : 0;
  const professionalTax = PROFESSIONAL_TAX;
  const totalDeductions = pf + esi + professionalTax;
  const netSalary = grossSalary - totalDeductions;
  return { grossSalary, pf, esi, professionalTax, totalDeductions, netSalary };
};

// GET /api/hr/payroll?month=&year=&employeeId=
exports.getPayrolls = async (req, res) => {
  try {
    const { page = 1, limit = 20, month, year, employeeId, status } = req.query;
    const query = {};
    if (month) query.month = Number(month);
    if (year) query.year = Number(year);
    if (employeeId) query.employeeId = employeeId;
    if (status) query.status = status;

    const [data, total] = await Promise.all([
      Payroll.find(query)
        .populate({ path: 'employeeId', select: 'employeeId department designation', populate: { path: 'userId', select: 'firstName lastName' } })
        .sort('-year -month')
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
      Payroll.countDocuments(query),
    ]);

    res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) || 1 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/payroll/generate  { employeeId, month, year, bonus?, otherDeductions? }
exports.generatePayroll = async (req, res) => {
  try {
    const { employeeId, month, year, bonus = 0, otherDeductions = 0 } = req.body;
    if (!employeeId || !month || !year) {
      return res.status(400).json({ success: false, message: 'employeeId, month and year are required' });
    }

    const employee = await Employee.findById(employeeId).populate('userId', 'firstName lastName');
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    const existing = await Payroll.findOne({ employeeId, month, year });
    if (existing) return res.status(400).json({ success: false, message: 'Payroll already generated for this month' });

    // Count approved loss-of-pay days in that month
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);
    const lopLeaves = await Leave.find({
      employeeId, status: 'approved', leaveType: 'loss_of_pay',
      startDate: { $lt: end }, endDate: { $gte: start },
    }).lean();
    const lopDays = lopLeaves.reduce((sum, l) => sum + l.days, 0);

    const s = employee.salary || {};
    const calc = calculateSalary({
      basic: s.basic || 0, hra: s.hra || 0, da: s.da || 0,
      specialAllowance: s.specialAllowance || 0, bonus, lopDays,
    });

    const payroll = await Payroll.create({
      employeeId, userId: employee.userId, month, year,
      basic: s.basic || 0, hra: s.hra || 0, da: s.da || 0, specialAllowance: s.specialAllowance || 0,
      bonus, lopDays, otherDeductions,
      grossSalary: calc.grossSalary, pf: calc.pf, esi: calc.esi, professionalTax: calc.professionalTax,
      totalDeductions: calc.totalDeductions + otherDeductions,
      netSalary: calc.netSalary - otherDeductions,
      status: 'pending', generatedAt: new Date(), tenantId: req.user.tenantId || null,
    });

    res.status(201).json({ success: true, data: payroll });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/payroll/:id/mark-paid
exports.markPaid = async (req, res) => {
  try {
    const payroll = await Payroll.findByIdAndUpdate(req.params.id, { status: 'paid', paidAt: new Date() }, { new: true });
    if (!payroll) return res.status(404).json({ success: false, message: 'Payroll record not found' });
    res.json({ success: true, data: payroll });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/payroll/:id/payslip  -> streams a PDF payslip
exports.downloadPayslip = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id).populate({
      path: 'employeeId',
      select: 'employeeId department designation',
      populate: { path: 'userId', select: 'firstName lastName email' },
    });
    if (!payroll) return res.status(404).json({ success: false, message: 'Payroll record not found' });

    const monthName = new Date(payroll.year, payroll.month - 1).toLocaleString('default', { month: 'long' });
    const emp = payroll.employeeId;
    const fileName = `payslip-${emp.employeeId}-${payroll.month}-${payroll.year}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    doc.fontSize(18).text('SMaRT Simulator', { align: 'center' });
    doc.fontSize(12).text('Payslip', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Pay Period: ${monthName} ${payroll.year}`, { align: 'center' });
    doc.moveDown();

    doc.fontSize(11).text(`Employee: ${emp.userId.firstName} ${emp.userId.lastName}`);
    doc.text(`Employee ID: ${emp.employeeId}`);
    doc.text(`Department: ${emp.department || '-'}`);
    doc.text(`Designation: ${emp.designation || '-'}`);
    doc.moveDown();

    const row = (label, value) => doc.text(`${label}`, { continued: true, width: 300 }).text(`${value}`, { align: 'right' });

    doc.fontSize(12).text('Earnings', { underline: true });
    row('Basic Salary', payroll.basic.toFixed(2));
    row('HRA', payroll.hra.toFixed(2));
    row('DA', payroll.da.toFixed(2));
    row('Special Allowance', payroll.specialAllowance.toFixed(2));
    row('Bonus', payroll.bonus.toFixed(2));
    if (payroll.lopDays) row('LOP Days', payroll.lopDays);
    doc.moveDown(0.5);
    row('Gross Salary', payroll.grossSalary.toFixed(2));

    doc.moveDown();
    doc.fontSize(12).text('Deductions', { underline: true });
    row('Provident Fund (PF)', payroll.pf.toFixed(2));
    row('ESI', payroll.esi.toFixed(2));
    row('Professional Tax', payroll.professionalTax.toFixed(2));
    if (payroll.otherDeductions) row('Other Deductions', payroll.otherDeductions.toFixed(2));
    doc.moveDown(0.5);
    row('Total Deductions', payroll.totalDeductions.toFixed(2));

    doc.moveDown();
    doc.fontSize(13).text(`Net Salary: ₹${payroll.netSalary.toFixed(2)}`, { underline: true });

    doc.moveDown(2);
    doc.fontSize(8).fillColor('gray').text('This is a system-generated payslip and does not require a signature.', { align: 'center' });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
