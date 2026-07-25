// const express = require('express');
// const router = express.Router();
// const { protect, authorize } = require('../middleware/auth');
// const { uploaders } = require('../middleware/upload');
// const User = require('../models/User');
// const { AuditLog, Employee, Enrollment, Payment } = require('../models');
// router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), async (req, res) => {
//   try {
//     const { page=1, limit=20, search, role, status, panel } = req.query;
//     const query = {};
//     if (search) query.$or = [{ firstName: { $regex: search, $options: 'i' } }, { lastName: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
//     if (role) query.role = role;
//     if (status) query.status = status;
//     if (panel) query.panel = panel;
//     const [users, total] = await Promise.all([
//       User.find(query).populate('roleId', 'name').sort('-createdAt').skip((page-1)*limit).limit(Number(limit)).lean(),
//       User.countDocuments(query)
//     ]);
//     res.json({ success: true, data: users, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total/limit) } });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.get('/:id', protect, async (req, res) => {
//   try {
//     const user = await User.findById(req.params.id).populate('roleId', 'name permissions');
//     if (!user) return res.status(404).json({ success: false, message: 'User not found' });
//     res.json({ success: true, data: user.toSafeObject() });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.post('/', protect, authorize('super_admin', 'sub_admin', 'hr'), async (req, res) => {
//   try {
//     const user = await User.create(req.body);
//     await AuditLog.create({ userId: req.user._id, action: 'create_user', module: 'users', resourceId: user._id, result: 'success', ip: req.ip });
//     res.status(201).json({ success: true, data: user.toSafeObject() });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.put('/:id', protect, async (req, res) => {
//   try {
//     const allowedFields = ['firstName', 'lastName', 'phone', 'role', 'status', 'department', 'designation', 'roleId', 'customPermissions'];
//     const updates = {};
//     allowedFields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
//     const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
//     if (!user) return res.status(404).json({ success: false, message: 'User not found' });
//     res.json({ success: true, data: user.toSafeObject() });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.delete('/:id', protect, authorize('super_admin'), async (req, res) => {
//   try {
//     await User.findByIdAndDelete(req.params.id);
//     res.json({ success: true, message: 'User deleted' });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.put('/:id/suspend', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const user = await User.findByIdAndUpdate(req.params.id, { status: 'suspended', isBanned: req.body.ban || false, banReason: req.body.reason }, { new: true });
//     res.json({ success: true, data: user.toSafeObject() });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.post('/impersonate/:id', protect, authorize('super_admin'), async (req, res) => {
//   try {
//     const jwt = require('jsonwebtoken');
//     const user = await User.findById(req.params.id);
//     if (!user) return res.status(404).json({ success: false, message: 'User not found' });
//     const token = jwt.sign({ id: user._id, impersonatedBy: req.user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
//     await AuditLog.create({ userId: req.user._id, action: 'impersonate', module: 'users', resourceId: user._id, result: 'success', ip: req.ip });
//     res.json({ success: true, data: { token, user: user.toSafeObject() } });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.post('/bulk-import', protect, authorize('super_admin', 'hr'), uploaders.hr.single('file'), async (req, res) => {
//   try {
//     res.json({ success: true, message: 'Bulk import initiated. Users will be created in background.' });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });






// // Add these routes to your existing routes/users.js file

// // GET /api/users/students - Get all students with purchase status
// router.get('/students', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const { page = 1, limit = 20, search, status, hasPurchased, assignedTo } = req.query;
//     const query = { role: 'student' };

//  console.log('/////////////////////////////Query params:', req.query);
  

//     if (search) {
//       query.$or = [
//         { firstName: { $regex: search, $options: 'i' } },
//         { lastName: { $regex: search, $options: 'i' } },
//         { email: { $regex: search, $options: 'i' } },
//         { phone: { $regex: search, $options: 'i' } },
//       ];
//     }
//     if (status) query.status = status;
//     if (hasPurchased !== undefined) {
//       query.hasPurchasedCourse = hasPurchased === 'true';
//     }
//     if (assignedTo) {
//       query['telecallerAssignment.assignedTo'] = assignedTo;
//     }

//     const skip = (page - 1) * limit;
//     const [students, total] = await Promise.all([
//       User.find(query)
//         .populate('referredBy', 'firstName lastName email')
//         .populate('telecallerAssignment.assignedTo', 'firstName lastName')
//         .select('-password -refreshToken -twoFactorSecret')
//         .sort('-createdAt')
//         .skip(skip)
//         .limit(Number(limit))
//         .lean(),
//       User.countDocuments(query),
//     ]);
// console.log('/////////////////////////////Fetched students:', students.length, 'Total:', total);
//     // Get enrollment counts for each student
//     const userIds = students.map(s => s._id);
//     const enrollments = await Enrollment.aggregate([
//       { $match: { userId: { $in: userIds } } },
//       { $group: { _id: '$userId', count: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } } } },
//     ]);
//     const enrollmentMap = {};
//     enrollments.forEach(e => { enrollmentMap[e._id] = { total: e.count, completed: e.completed }; });

//     // Get payment totals for each student
//     const payments = await Payment.aggregate([
//       { $match: { userId: { $in: userIds }, status: 'completed' } },
//       { $group: { _id: '$userId', total: { $sum: '$amount' }, count: { $sum: 1 } } },
//     ]);
//     const paymentMap = {};
//     payments.forEach(p => { paymentMap[p._id] = { total: p.total, count: p.count }; });

//     const enrichedStudents = students.map(s => ({
//       ...s,
//       enrollmentCount: enrollmentMap[s._id]?.total || 0,
//       completedCount: enrollmentMap[s._id]?.completed || 0,
//       totalSpent: paymentMap[s._id]?.total || 0,
//       purchaseCount: paymentMap[s._id]?.count || 0,
//     }));

//     res.json({
//       success: true,
//       data: enrichedStudents,
//       pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/users/students/stats - Get student statistics
// router.get('/students/stats', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const [total, purchased, notPurchased, active, suspended] = await Promise.all([
//       User.countDocuments({ role: 'student' }),
//       User.countDocuments({ role: 'student', hasPurchasedCourse: true }),
//       User.countDocuments({ role: 'student', hasPurchasedCourse: false }),
//       User.countDocuments({ role: 'student', status: 'active' }),
//       User.countDocuments({ role: 'student', status: 'suspended' }),
//     ]);

//     const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
//     const newThisWeek = await User.countDocuments({ role: 'student', createdAt: { $gte: weekAgo } });

//     const activeEnrollments = await Enrollment.distinct('userId', { status: 'active' });
//     const activeLearners = activeEnrollments.length;

//     res.json({
//       success: true,
//       data: {
//         total,
//         purchased,
//         notPurchased,
//         active,
//         suspended,
//         newThisWeek,
//         activeLearners,
//         conversionRate: total > 0 ? Math.round((purchased / total) * 100) : 0,
//       },
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/users/:id/courses - Get all courses purchased by a student
// router.get('/:id/courses', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const student = await User.findById(req.params.id);
//     if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

//     const enrollments = await Enrollment.find({ userId: student._id })
//       .populate('courseId', 'title thumbnail price pricingType')
//       .populate('paymentId', 'amount status invoiceNumber paidAt')
//       .sort('-enrolledAt');

//     res.json({
//       success: true,
//       data: {
//         student: student.toSafeObject(),
//         enrollments,
//       },
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// module.exports = router;

















// ////
// const express = require('express');
// const router = express.Router();
// const { protect, authorize } = require('../middleware/auth');
// const { uploaders } = require('../middleware/upload');
// const User = require('../models/User');
// const { AuditLog, Employee, Enrollment, Payment, Notification } = require('../models');
// // ============================================
// // GET /api/users - Get all users (with filters)
// // ============================================
// router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), async (req, res) => {
//   try {
//     const { page = 1, limit = 20, search, role, status, panel } = req.query;
//     const query = {};
//     if (search) {
//       query.$or = [
//         { firstName: { $regex: search, $options: 'i' } },
//         { lastName: { $regex: search, $options: 'i' } },
//         { email: { $regex: search, $options: 'i' } }
//       ];
//     }
//     if (role) query.role = role;
//     if (status) query.status = status;
//     if (panel) query.panel = panel;

//     const [users, total] = await Promise.all([
//       User.find(query)
//         .populate('roleId', 'name')
//         .sort('-createdAt')
//         .skip((page - 1) * limit)
//         .limit(Number(limit))
//         .lean(),
//       User.countDocuments(query)
//     ]);

//     res.json({
//       success: true,
//       data: users,
//       pagination: {
//         total,
//         page: Number(page),
//         limit: Number(limit),
//         pages: Math.ceil(total / limit)
//       }
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // STUDENT MANAGEMENT ROUTES (MUST BE BEFORE /:id ROUTES)
// // ============================================

// // GET /api/users/students - Get all students with purchase status
// router.get('/students', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const { page = 1, limit = 20, search, status, hasPurchased, assignedTo } = req.query;
//     const query = { role: 'student' };

//     if (search) {
//       query.$or = [
//         { firstName: { $regex: search, $options: 'i' } },
//         { lastName: { $regex: search, $options: 'i' } },
//         { email: { $regex: search, $options: 'i' } },
//         { phone: { $regex: search, $options: 'i' } },
//       ];
//     }
//     if (status) query.status = status;
//     if (hasPurchased !== undefined) {
//       query.hasPurchasedCourse = hasPurchased === 'true';
//     }
//     if (assignedTo) {
//       query['telecallerAssignment.assignedTo'] = assignedTo;
//     }

//     const skip = (page - 1) * limit;
//     const [students, total] = await Promise.all([
//       User.find(query)
//         .populate('referredBy', 'firstName lastName email')
//         .populate('telecallerAssignment.assignedTo', 'firstName lastName')
//         .select('-password -refreshToken -twoFactorSecret')
//         .sort('-createdAt')
//         .skip(skip)
//         .limit(Number(limit))
//         .lean(),
//       User.countDocuments(query),
//     ]);

//     // Get enrollment counts for each student
//     const userIds = students.map(s => s._id);
//     const enrollments = await Enrollment.aggregate([
//       { $match: { userId: { $in: userIds } } },
//       {
//         $group: {
//           _id: '$userId',
//           count: { $sum: 1 },
//           completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }
//         }
//       },
//     ]);
//     const enrollmentMap = {};
//     enrollments.forEach(e => {
//       enrollmentMap[e._id] = { total: e.count, completed: e.completed };
//     });

//     // Get payment totals for each student
//     const payments = await Payment.aggregate([
//       { $match: { userId: { $in: userIds }, status: 'completed' } },
//       {
//         $group: {
//           _id: '$userId',
//           total: { $sum: '$amount' },
//           count: { $sum: 1 }
//         }
//       },
//     ]);
//     const paymentMap = {};
//     payments.forEach(p => {
//       paymentMap[p._id] = { total: p.total, count: p.count };
//     });

//     const enrichedStudents = students.map(s => ({
//       ...s,
//       enrollmentCount: enrollmentMap[s._id]?.total || 0,
//       completedCount: enrollmentMap[s._id]?.completed || 0,
//       totalSpent: paymentMap[s._id]?.total || 0,
//       purchaseCount: paymentMap[s._id]?.count || 0,
//     }));

//     res.json({
//       success: true,
//       data: enrichedStudents,
//       pagination: {
//         total,
//         page: Number(page),
//         limit: Number(limit),
//         pages: Math.ceil(total / limit)
//       },
//     });
//   } catch (err) {
//     console.error('Error in /students route:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/users/students/stats - Get student statistics
// router.get('/students/stats', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const [total, purchased, notPurchased, active, suspended] = await Promise.all([
//       User.countDocuments({ role: 'student' }),
//       User.countDocuments({ role: 'student', hasPurchasedCourse: true }),
//       User.countDocuments({ role: 'student', hasPurchasedCourse: false }),
//       User.countDocuments({ role: 'student', status: 'active' }),
//       User.countDocuments({ role: 'student', status: 'suspended' }),
//     ]);

//     const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
//     const newThisWeek = await User.countDocuments({
//       role: 'student',
//       createdAt: { $gte: weekAgo }
//     });

//     const activeEnrollments = await Enrollment.distinct('userId', { status: 'active' });
//     const activeLearners = activeEnrollments.length;

//     res.json({
//       success: true,
//       data: {
//         total,
//         purchased,
//         notPurchased,
//         active,
//         suspended,
//         newThisWeek,
//         activeLearners,
//         conversionRate: total > 0 ? Math.round((purchased / total) * 100) : 0,
//       },
//     });
//   } catch (err) {
//     console.error('Error in /students/stats route:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // USER BY ID ROUTES (COME AFTER SPECIFIC ROUTES)
// // ============================================

// // GET /api/users/:id - Get user by ID
// router.get('/:id', protect, async (req, res) => {
//   try {
//     const user = await User.findById(req.params.id).populate('roleId', 'name permissions');
//     if (!user) return res.status(404).json({ success: false, message: 'User not found' });
//     res.json({ success: true, data: user.toSafeObject() });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/users/:id/courses - Get all courses purchased by a student
// router.get('/:id/courses', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const student = await User.findById(req.params.id);
//     if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

//     const enrollments = await Enrollment.find({ userId: student._id })
//       .populate('courseId', 'title thumbnail price pricingType')
//       .populate('paymentId', 'amount status invoiceNumber paidAt')
//       .sort('-enrolledAt');

//     res.json({
//       success: true,
//       data: {
//         student: student.toSafeObject(),
//         enrollments,
//       },
//     });
//   } catch (err) {
//     console.error('Error in /:id/courses route:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // USER CRUD OPERATIONS
// // ============================================

// // POST /api/users - Create new user
// router.post('/', protect, authorize('super_admin', 'sub_admin', 'hr'), async (req, res) => {
//   try {
//     const user = await User.create(req.body);
//     await AuditLog.create({
//       userId: req.user._id,
//       action: 'create_user',
//       module: 'users',
//       resourceId: user._id,
//       result: 'success',
//       ip: req.ip
//     });
//     res.status(201).json({ success: true, data: user.toSafeObject() });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // PUT /api/users/:id - Update user
// router.put('/:id', protect, async (req, res) => {
//   try {
//     const allowedFields = [
//       'firstName',
//       'lastName',
//       'phone',
//       'role',
//       'status',
//       'department',
//       'designation',
//       'roleId',
//       'customPermissions'
//     ];
//     const updates = {};
//     allowedFields.forEach(f => {
//       if (req.body[f] !== undefined) updates[f] = req.body[f];
//     });

//     const user = await User.findByIdAndUpdate(req.params.id, updates, {
//       new: true,
//       runValidators: true
//     });
//     if (!user) return res.status(404).json({ success: false, message: 'User not found' });
//     res.json({ success: true, data: user.toSafeObject() });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // DELETE /api/users/:id - Delete user (super admin only)
// router.delete('/:id', protect, authorize('super_admin'), async (req, res) => {
//   try {
//     await User.findByIdAndDelete(req.params.id);
//     res.json({ success: true, message: 'User deleted' });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // PUT /api/users/:id/suspend - Suspend/unsuspend user
// router.put('/:id/suspend', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const user = await User.findByIdAndUpdate(
//       req.params.id,
//       {
//         status: 'suspended',
//         isBanned: req.body.ban || false,
//         banReason: req.body.reason
//       },
//       { new: true }
//     );
//     res.json({ success: true, data: user.toSafeObject() });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // POST /api/users/impersonate/:id - Impersonate user (super admin only)
// router.post('/impersonate/:id', protect, authorize('super_admin'), async (req, res) => {
//   try {
//     const jwt = require('jsonwebtoken');
//     const user = await User.findById(req.params.id);
//     if (!user) return res.status(404).json({ success: false, message: 'User not found' });

//     const token = jwt.sign(
//       { id: user._id, impersonatedBy: req.user._id },
//       process.env.JWT_SECRET,
//       { expiresIn: '1h' }
//     );

//     await AuditLog.create({
//       userId: req.user._id,
//       action: 'impersonate',
//       module: 'users',
//       resourceId: user._id,
//       result: 'success',
//       ip: req.ip
//     });

//     res.json({ success: true, data: { token, user: user.toSafeObject() } });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // POST /api/users/bulk-import - Bulk import users
// router.post('/bulk-import', protect, authorize('super_admin', 'hr'), uploaders.hr.single('file'), async (req, res) => {
//   try {
//     res.json({
//       success: true,
//       message: 'Bulk import initiated. Users will be created in background.'
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });














// // POST /api/users/:id/assign-telecaller - Assign telecaller to student
// router.post('/:id/assign-telecaller', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const { telecallerId, notes } = req.body;
//     const studentId = req.params.id;

//     // Check if student exists
//     const student = await User.findById(studentId);
//     if (!student) {
//       return res.status(404).json({ success: false, message: 'Student not found' });
//     }

//     // Check if student is actually a student
//     if (student.role !== 'student') {
//       return res.status(400).json({ success: false, message: 'User is not a student' });
//     }

//     // Check if telecaller exists and has telecaller role
//     const telecaller = await User.findById(telecallerId);
//     if (!telecaller) {
//       return res.status(404).json({ success: false, message: 'Telecaller not found' });
//     }
//     if (telecaller.role !== 'telecaller') {
//       return res.status(400).json({ success: false, message: 'Selected user is not a telecaller' });
//     }

//     // Update student with telecaller assignment
//     student.telecallerAssignment = {
//       assignedTo: telecallerId,
//       assignedBy: req.user._id,
//       assignedAt: new Date(),
//       callStatus: 'not_contacted',
//       temperature: 'cold',
//       callCount: 0,
//       callHistory: [],
//     };
//     await student.save();

//     // Create notification for telecaller
//     await Notification.create({
//       userId: telecallerId,
//       title: 'New Student Assigned',
//       message: `Student ${student.firstName} ${student.lastName} has been assigned to you.`,
//       type: 'info',
//       link: `/telecaller/leads`,
//     });

//     // Create audit log
//     await AuditLog.create({
//       userId: req.user._id,
//       action: 'assign_telecaller',
//       module: 'users',
//       resourceId: studentId,
//       result: 'success',
//       ip: req.ip,
//       details: {
//         student: `${student.firstName} ${student.lastName}`,
//         telecaller: `${telecaller.firstName} ${telecaller.lastName}`,
//       },
//     });

//     res.json({
//       success: true,
//       message: `Telecaller assigned successfully`,
//       data: {
//         student: student.toSafeObject(),
//         telecaller: {
//           _id: telecaller._id,
//           firstName: telecaller.firstName,
//           lastName: telecaller.lastName,
//           email: telecaller.email,
//         },
//       },
//     });
//   } catch (err) {
//     console.error('Error in assign-telecaller route:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/users/telecallers - Get all telecallers for assignment dropdown
// router.get('/telecallers', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const telecallers = await User.find({ 
//       role: 'telecaller', 
//       status: 'active' 
//     }).select('firstName lastName email phone status');
    
//     res.json({
//       success: true,
//       data: telecallers,
//     });
//   } catch (err) {
//     console.error('Error in /telecallers route:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/users/:id/telecaller-history - Get call history for a student
// router.get('/:id/telecaller-history', protect, authorize('super_admin', 'sub_admin', 'telecaller'), async (req, res) => {
//   try {
//     const student = await User.findById(req.params.id)
//       .populate('telecallerAssignment.assignedTo', 'firstName lastName email')
//       .populate('telecallerAssignment.assignedBy', 'firstName lastName email')
//       .populate('telecallerAssignment.callHistory.calledBy', 'firstName lastName email');
    
//     if (!student) {
//       return res.status(404).json({ success: false, message: 'Student not found' });
//     }

//     res.json({
//       success: true,
//       data: student.telecallerAssignment || { callHistory: [] },
//     });
//   } catch (err) {
//     console.error('Error in telecaller-history route:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });


// module.exports = router;
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { uploaders } = require('../middleware/upload');
const User = require('../models/User');
const { AuditLog, Employee, Enrollment, Payment, Notification } = require('../models');

// ============================================
// GET /api/users - Get all users (with filters)
// ============================================
router.get('/', protect, authorize('super_admin', 'sub_admin', 'hr'), async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role, status, panel } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) query.role = role;
    if (status) query.status = status;
    if (panel) query.panel = panel;

    const [users, total] = await Promise.all([
      User.find(query)
        .populate('roleId', 'name')
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .lean(),
      User.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// STUDENT MANAGEMENT ROUTES (MUST BE BEFORE /:id ROUTES)
// ============================================

// GET /api/users/students - Get all students with purchase status
router.get('/students', protect, authorize('super_admin', 'sub_admin','crm'), async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status, hasPurchased, assignedTo } = req.query;
    const query = { role: 'student' };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) query.status = status;
    if (hasPurchased !== undefined) {
      query.hasPurchasedCourse = hasPurchased === 'true';
    }
    if (assignedTo) {
      query['telecallerAssignment.assignedTo'] = assignedTo;
    }

    const skip = (page - 1) * limit;
    const [students, total] = await Promise.all([
      User.find(query)
        .populate('referredBy', 'firstName lastName email')
        .populate('telecallerAssignment.assignedTo', 'firstName lastName')
        .select('-password -refreshToken -twoFactorSecret')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      User.countDocuments(query),
    ]);

    // Get enrollment counts for each student
    const userIds = students.map(s => s._id);
    const enrollments = await Enrollment.aggregate([
      { $match: { userId: { $in: userIds } } },
      {
        $group: {
          _id: '$userId',
          count: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }
        }
      },
    ]);
    const enrollmentMap = {};
    enrollments.forEach(e => {
      enrollmentMap[e._id] = { total: e.count, completed: e.completed };
    });

    // Get payment totals for each student
    const payments = await Payment.aggregate([
      { $match: { userId: { $in: userIds }, status: 'completed' } },
      {
        $group: {
          _id: '$userId',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
    ]);
    const paymentMap = {};
    payments.forEach(p => {
      paymentMap[p._id] = { total: p.total, count: p.count };
    });

    const enrichedStudents = students.map(s => ({
      ...s,
      enrollmentCount: enrollmentMap[s._id]?.total || 0,
      completedCount: enrollmentMap[s._id]?.completed || 0,
      totalSpent: paymentMap[s._id]?.total || 0,
      purchaseCount: paymentMap[s._id]?.count || 0,
    }));

    res.json({
      success: true,
      data: enrichedStudents,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      },
    });
  } catch (err) {
    console.error('Error in /students route:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/users/students/stats - Get student statistics
router.get('/students/stats', protect, authorize('super_admin', 'sub_admin','crm'), async (req, res) => {
  try {
    const [total, purchased, notPurchased, active, suspended] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', hasPurchasedCourse: true }),
      User.countDocuments({ role: 'student', hasPurchasedCourse: false }),
      User.countDocuments({ role: 'student', status: 'active' }),
      User.countDocuments({ role: 'student', status: 'suspended' }),
    ]);

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newThisWeek = await User.countDocuments({
      role: 'student',
      createdAt: { $gte: weekAgo }
    });

    const activeEnrollments = await Enrollment.distinct('userId', { status: 'active' });
    const activeLearners = activeEnrollments.length;

    res.json({
      success: true,
      data: {
        total,
        purchased,
        notPurchased,
        active,
        suspended,
        newThisWeek,
        activeLearners,
        conversionRate: total > 0 ? Math.round((purchased / total) * 100) : 0,
      },
    });
  } catch (err) {
    console.error('Error in /students/stats route:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// TELECALLER ROUTES (MUST BE BEFORE /:id ROUTES)
// ============================================

// GET /api/users/telecallers - Get all telecallers for assignment dropdown
router.get('/telecallers', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const telecallers = await User.find({ 
      role: 'telecaller', 
      status: 'active' 
    }).select('firstName lastName email phone status');
    
    res.json({
      success: true,
      data: telecallers,
    });
  } catch (err) {
    console.error('Error in /telecallers route:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/users/:id/assign-telecaller - Assign telecaller to student
router.post('/:id/assign-telecaller', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { telecallerId, notes } = req.body;
    const studentId = req.params.id;

    // Check if student exists
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Check if student is actually a student
    if (student.role !== 'student') {
      return res.status(400).json({ success: false, message: 'User is not a student' });
    }

    // Check if telecaller exists and has telecaller role
    const telecaller = await User.findById(telecallerId);
    if (!telecaller) {
      return res.status(404).json({ success: false, message: 'Telecaller not found' });
    }
    if (telecaller.role !== 'telecaller') {
      return res.status(400).json({ success: false, message: 'Selected user is not a telecaller' });
    }

    // Update student with telecaller assignment
    student.telecallerAssignment = {
      assignedTo: telecallerId,
      assignedBy: req.user._id,
      assignedAt: new Date(),
      callStatus: 'not_contacted',
      temperature: 'cold',
      callCount: 0,
      callHistory: [],
    };
    await student.save();

    // Create notification for telecaller
    await Notification.create({
      userId: telecallerId,
      title: 'New Student Assigned',
      message: `Student ${student.firstName} ${student.lastName} has been assigned to you.`,
      type: 'info',
      link: `/telecaller/leads`,
    });

    // Create audit log
    await AuditLog.create({
      userId: req.user._id,
      action: 'assign_telecaller',
      module: 'users',
      resourceId: studentId,
      result: 'success',
      ip: req.ip,
    });

    res.json({
      success: true,
      message: `Telecaller assigned successfully`,
      data: {
        student: student.toSafeObject(),
        telecaller: {
          _id: telecaller._id,
          firstName: telecaller.firstName,
          lastName: telecaller.lastName,
          email: telecaller.email,
        },
      },
    });
  } catch (err) {
    console.error('Error in assign-telecaller route:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/users/:id/telecaller-history - Get call history for a student
router.get('/:id/telecaller-history', protect, authorize('super_admin', 'sub_admin', 'telecaller'), async (req, res) => {
  try {
    const student = await User.findById(req.params.id)
      .populate('telecallerAssignment.assignedTo', 'firstName lastName email')
      .populate('telecallerAssignment.assignedBy', 'firstName lastName email')
      .populate('telecallerAssignment.callHistory.calledBy', 'firstName lastName email');
    
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.json({
      success: true,
      data: student.telecallerAssignment || { callHistory: [] },
    });
  } catch (err) {
    console.error('Error in telecaller-history route:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// USER BY ID ROUTES (COME AFTER SPECIFIC ROUTES)
// ============================================

// GET /api/users/:id - Get user by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('roleId', 'name permissions');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/users/:id/courses - Get all courses purchased by a student
router.get('/:id/courses', protect, authorize('super_admin', 'sub_admin','crm'), async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const enrollments = await Enrollment.find({ userId: student._id })
      .populate('courseId', 'title thumbnail price pricingType')
      .populate('paymentId', 'amount status invoiceNumber paidAt')
      .sort('-enrolledAt');

    res.json({
      success: true,
      data: {
        student: student.toSafeObject(),
        enrollments,
      },
    });
  } catch (err) {
    console.error('Error in /:id/courses route:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// USER CRUD OPERATIONS
// ============================================

// POST /api/users - Create new user
router.post('/', protect, authorize('super_admin', 'sub_admin', 'hr'), async (req, res) => {
  try {
    const user = await User.create(req.body);
    await AuditLog.create({
      userId: req.user._id,
      action: 'create_user',
      module: 'users',
      resourceId: user._id,
      result: 'success',
      ip: req.ip
    });
    res.status(201).json({ success: true, data: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', protect, async (req, res) => {
  try {
    const allowedFields = [
      'firstName',
      'lastName',
      'phone',
      'role',
      'status',
      'department',
      'designation',
      'roleId',
      'customPermissions'
    ];
    const updates = {};
    allowedFields.forEach(f => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/users/:id - Delete user (super admin only)
router.delete('/:id', protect, authorize('super_admin'), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/:id/suspend - Suspend/unsuspend user
router.put('/:id/suspend', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        status: 'suspended',
        isBanned: req.body.ban || false,
        banReason: req.body.reason
      },
      { new: true }
    );
    res.json({ success: true, data: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/users/impersonate/:id - Impersonate user (super admin only)
router.post('/impersonate/:id', protect, authorize('super_admin'), async (req, res) => {
  try {
    const jwt = require('jsonwebtoken');
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const token = jwt.sign(
      { id: user._id, impersonatedBy: req.user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    await AuditLog.create({
      userId: req.user._id,
      action: 'impersonate',
      module: 'users',
      resourceId: user._id,
      result: 'success',
      ip: req.ip
    });

    res.json({ success: true, data: { token, user: user.toSafeObject() } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/users/bulk-import - Bulk import users
router.post('/bulk-import', protect, authorize('super_admin', 'hr'), uploaders.hr.single('file'), async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Bulk import initiated. Users will be created in background.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});










/////21-7-26
// ============================================
// ADMIN - KYC MANAGEMENT
// ============================================

// GET /api/admin/kyc/pending - Get all partners with pending KYC
router.get('/kyc/pending', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {
      role: 'partner',
      kycStatus: { $in: ['submitted', 'pending'] },
    };
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'partnerDetails.companyName': { $regex: search, $options: 'i' } },
      ];
    }
    
    const skip = (page - 1) * limit;
    const [partners, total] = await Promise.all([
      User.find(query)
        .select('firstName lastName email phone partnerDetails kycStatus kycDocuments kycSubmittedAt createdAt')
        .sort('-kycSubmittedAt')
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(query),
    ]);
    
    res.json({
      success: true,
      data: partners,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Error fetching pending KYC:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/kyc/:userId - Get partner KYC details
router.get('/kyc/:userId', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('firstName lastName email phone partnerDetails kycStatus kycDocuments kycSubmittedAt kycVerifiedAt kycRejectionReason kycVerifiedBy');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    if (user.role !== 'partner') {
      return res.status(400).json({ success: false, message: 'User is not a partner' });
    }
    
    // Get verifier details
    let verifier = null;
    if (user.kycVerifiedBy) {
      verifier = await User.findById(user.kycVerifiedBy).select('firstName lastName email');
    }
    
    res.json({
      success: true,
      data: {
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          partnerDetails: user.partnerDetails,
        },
        kycStatus: user.kycStatus,
        documents: user.kycDocuments || [],
        submittedAt: user.kycSubmittedAt,
        verifiedAt: user.kycVerifiedAt,
        rejectionReason: user.kycRejectionReason,
        verifiedBy: verifier,
      },
    });
  } catch (err) {
    console.error('Error fetching KYC details:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/admin/kyc/:userId/verify - Verify KYC
router.put('/kyc/:userId/verify', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { comments } = req.body;
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    if (user.role !== 'partner') {
      return res.status(400).json({ success: false, message: 'User is not a partner' });
    }
    
    // Update KYC status
    user.kycStatus = 'verified';
    user.kycVerifiedAt = new Date();
    user.kycVerifiedBy = req.user._id;
    user.kycRejectionReason = null;
    
    // Mark documents as verified
    if (user.kycDocuments && user.kycDocuments.length > 0) {
      user.kycDocuments.forEach(doc => {
        doc.verified = true;
        doc.verifiedAt = new Date();
        doc.verifiedBy = req.user._id;
        if (comments) doc.comments = comments;
      });
    }
    
    // Update partner status
    if (user.partnerDetails) {
      user.partnerDetails.kycVerified = true;
      user.partnerDetails.status = 'approved';
    }
    
    await user.save();
    
    // Create notification for partner
    await Notification.create({
      userId: user._id,
      title: '✅ KYC Verified!',
      message: `Your KYC has been verified successfully. You can now access all partner features.`,
      type: 'success',
      link: '/partner/kyc',
    });
    
    // Audit log
    await AuditLog.create({
      userId: req.user._id,
      action: 'kyc_verify',
      module: 'admin',
      resourceId: user._id,
      result: 'success',
      ip: req.ip,
    });
    
    res.json({
      success: true,
      message: 'KYC verified successfully',
      data: {
        kycStatus: user.kycStatus,
        verifiedAt: user.kycVerifiedAt,
      },
    });
  } catch (err) {
    console.error('Error verifying KYC:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/admin/kyc/:userId/reject - Reject KYC
router.put('/kyc/:userId/reject', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { reason, comments } = req.body;
    
    if (!reason) {
      return res.status(400).json({ success: false, message: 'Rejection reason is required' });
    }
    
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    if (user.role !== 'partner') {
      return res.status(400).json({ success: false, message: 'User is not a partner' });
    }
    
    // Update KYC status
    user.kycStatus = 'rejected';
    user.kycRejectedAt = new Date();
    user.kycRejectionReason = reason;
    user.kycVerifiedBy = req.user._id;
    
    // Update documents
    if (user.kycDocuments && user.kycDocuments.length > 0) {
      user.kycDocuments.forEach(doc => {
        doc.verified = false;
        doc.verifiedAt = new Date();
        doc.verifiedBy = req.user._id;
        if (comments) doc.comments = comments;
      });
    }
    
    // Update partner status
    if (user.partnerDetails) {
      user.partnerDetails.kycVerified = false;
      user.partnerDetails.status = 'rejected';
    }
    
    await user.save();
    
    // Create notification for partner
    await Notification.create({
      userId: user._id,
      title: '❌ KYC Rejected',
      message: `Your KYC has been rejected. Reason: ${reason}. Please upload corrected documents.`,
      type: 'error',
      link: '/partner/kyc',
    });
    
    // Audit log
    await AuditLog.create({
      userId: req.user._id,
      action: 'kyc_reject',
      module: 'admin',
      resourceId: user._id,
      result: 'success',
      ip: req.ip,
    });
    
    res.json({
      success: true,
      message: 'KYC rejected',
      data: {
        kycStatus: user.kycStatus,
        rejectionReason: user.kycRejectionReason,
      },
    });
  } catch (err) {
    console.error('Error rejecting KYC:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/kyc/all - Get all partners with KYC status
router.get('/kyc/all', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = { role: 'partner' };
    
    if (status) query.kycStatus = status;
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'partnerDetails.companyName': { $regex: search, $options: 'i' } },
      ];
    }
    
    const skip = (page - 1) * limit;
    const [partners, total] = await Promise.all([
      User.find(query)
        .select('firstName lastName email phone partnerDetails kycStatus kycSubmittedAt kycVerifiedAt createdAt')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(query),
    ]);
    
    // Get stats
    const stats = {
      total: await User.countDocuments({ role: 'partner' }),
      verified: await User.countDocuments({ role: 'partner', kycStatus: 'verified' }),
      pending: await User.countDocuments({ role: 'partner', kycStatus: { $in: ['submitted', 'pending'] } }),
      rejected: await User.countDocuments({ role: 'partner', kycStatus: 'rejected' }),
      notSubmitted: await User.countDocuments({ role: 'partner', kycStatus: 'not_submitted' }),
    };
    
    res.json({
      success: true,
      data: partners,
      stats,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Error fetching partners:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});


module.exports = router;