// // const express = require('express');
// // const router = express.Router();
// // const { protect, authorize } = require('../middleware/auth');
// // const { Lead } = require('../models');

// // router.get('/leads', protect, async (req, res) => {
// //   try {
// //     const { page=1, limit=20, status, source, search } = req.query;
// //     const query = {};
// //     if (status) query.status = status;
// //     if (source) query.source = source;
// //     if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { phone: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
// //     const [data, total] = await Promise.all([
// //       Lead.find(query).populate('assignedTo', 'firstName lastName').populate('interestedCourses', 'title').sort('-createdAt').skip((page-1)*limit).limit(Number(limit)),
// //       Lead.countDocuments(query)
// //     ]);
// //     res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total/limit) } });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // router.post('/leads', protect, async (req, res) => {
// //   try {
// //     const lead = await Lead.create(req.body);
// //     res.status(201).json({ success: true, data: lead });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // router.put('/leads/:id', protect, async (req, res) => {
// //   try {
// //     const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
// //     res.json({ success: true, data: lead });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // router.put('/leads/:id/assign', protect, authorize('super_admin', 'sub_admin', 'crm'), async (req, res) => {
// //   try {
// //     const { assignedTo } = req.body;
// //     const lead = await Lead.findByIdAndUpdate(req.params.id, { assignedTo }, { new: true });
// //     res.json({ success: true, data: lead });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // router.get('/pipeline', protect, async (req, res) => {
// //   try {
// //     const pipeline = await Lead.aggregate([
// //       { $group: { _id: '$status', leads: { $push: { _id: '$_id', name: '$name', phone: '$phone' } }, count: { $sum: 1 } } }
// //     ]);
// //     res.json({ success: true, data: pipeline });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // router.post('/leads/bulk-import', protect, authorize('super_admin', 'sub_admin', 'crm'), async (req, res) => {
// //   try {
// //     const { leads } = req.body;
// //     const created = await Lead.insertMany(leads.map(l => ({ ...l, source: l.source || 'manual' })));
// //     res.status(201).json({ success: true, message: `${created.length} leads imported.`, data: created });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // module.exports = router;






// const express = require('express');
// const router = express.Router();
// const { protect, authorize } = require('../middleware/auth');
// const { Lead, User, Course, Enrollment, Payment, Notification, AuditLog } = require('../models');

// // ============================================
// // GET /api/crm/leads - Get all leads with filters
// // ============================================
// router.get('/leads', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const { 
//       page = 1, 
//       limit = 50, 
//       search, 
//       status, 
//       temperature, 
//       source,
//       assignedTo,
//       dateFrom,
//       dateTo,
//       sortBy = 'createdAt',
//       sortOrder = 'desc'
//     } = req.query;
    
//     const query = {};
    
//     // Search
//     if (search) {
//       query.$or = [
//         { name: { $regex: search, $options: 'i' } },
//         { email: { $regex: search, $options: 'i' } },
//         { phone: { $regex: search, $options: 'i' } },
//       ];
//     }
    
//     // Filters
//     if (status) query.status = status;
//     if (temperature) query.temperature = temperature;
//     if (source) query.source = source;
//     if (assignedTo) query.assignedTo = assignedTo;
//     if (dateFrom) query.createdAt = { $gte: new Date(dateFrom) };
//     if (dateTo) query.createdAt = { ...query.createdAt, $lte: new Date(dateTo) };
    
//     // Only show leads for CRM users (not all leads for super admin)
//     if (req.user.role === 'crm') {
//       query.assignedTo = req.user._id;
//     }
    
//     const skip = (page - 1) * limit;
//     const sort = {};
//     sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
//     const [leads, total] = await Promise.all([
//       Lead.find(query)
//         .populate('assignedTo', 'firstName lastName email avatar')
//         .populate('interestedCourses', 'title thumbnail price')
//         .populate('notes.createdBy', 'firstName lastName')
//         .populate('activities.createdBy', 'firstName lastName')
//         .populate('enrollmentId', 'status progress')
//         .sort(sort)
//         .skip(skip)
//         .limit(Number(limit))
//         .lean(),
//       Lead.countDocuments(query),
//     ]);
    
//     // Get stats
//     const stats = {
//       total: await Lead.countDocuments(query),
//       new: await Lead.countDocuments({ ...query, status: 'new' }),
//       contacted: await Lead.countDocuments({ ...query, status: 'contacted' }),
//       followUp: await Lead.countDocuments({ ...query, status: 'follow_up' }),
//       interested: await Lead.countDocuments({ ...query, status: 'interested' }),
//       converted: await Lead.countDocuments({ ...query, status: 'converted' }),
//       lost: await Lead.countDocuments({ ...query, status: 'lost' }),
//     };
    
//     res.json({
//       success: true,
//       data: leads,
//       stats,
//       pagination: {
//         total,
//         page: Number(page),
//         limit: Number(limit),
//         pages: Math.ceil(total / limit),
//       },
//     });
//   } catch (err) {
//     console.error('Error fetching leads:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // GET /api/crm/leads/stats - Get lead statistics
// // ============================================
// router.get('/leads/stats', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const query = req.user.role === 'crm' ? { assignedTo: req.user._id } : {};
    
//     const [total, byStatus, byTemperature, bySource, monthlyTrend] = await Promise.all([
//       Lead.countDocuments(query),
//       Lead.aggregate([
//         { $match: query },
//         { $group: { _id: '$status', count: { $sum: 1 } } },
//         { $sort: { count: -1 } }
//       ]),
//       Lead.aggregate([
//         { $match: query },
//         { $group: { _id: '$temperature', count: { $sum: 1 } } },
//       ]),
//       Lead.aggregate([
//         { $match: query },
//         { $group: { _id: '$source', count: { $sum: 1 } } },
//         { $sort: { count: -1 } },
//         { $limit: 5 }
//       ]),
//       Lead.aggregate([
//         { $match: { ...query, createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
//         { $group: {
//             _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
//             count: { $sum: 1 }
//           }
//         },
//         { $sort: { _id: 1 } }
//       ]),
//     ]);
    
//     // Calculate conversion rate
//     const converted = byStatus.find(s => s._id === 'converted')?.count || 0;
//     const conversionRate = total > 0 ? Math.round((converted / total) * 100) : 0;
    
//     res.json({
//       success: true,
//       data: {
//         total,
//         conversionRate,
//         byStatus,
//         byTemperature,
//         bySource,
//         monthlyTrend,
//       },
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // GET /api/crm/leads/:id - Get single lead
// // ============================================
// router.get('/leads/:id', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const lead = await Lead.findById(req.params.id)
//       .populate('assignedTo', 'firstName lastName email avatar phone')
//       .populate('interestedCourses', 'title thumbnail price description')
//       .populate('notes.createdBy', 'firstName lastName avatar')
//       .populate('activities.createdBy', 'firstName lastName')
//       .populate('enrollmentId', 'status progress completedAt')
//       .populate('enrollmentId.courseId', 'title')
//       .populate('enrollmentId.paymentId', 'amount status invoiceNumber');
    
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     // Check if user has permission
//     if (req.user.role === 'crm' && lead.assignedTo?._id?.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ success: false, message: 'Access denied' });
//     }
    
//     res.json({
//       success: true,
//       data: lead,
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // POST /api/crm/leads - Create new lead
// // ============================================
// router.post('/leads', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const { name, phone, email, source, status, temperature, notes, interestedCourses } = req.body;
    
//     // Check if lead already exists
//     const existingLead = await Lead.findOne({ phone });
//     if (existingLead) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Lead with this phone number already exists' 
//       });
//     }
    
//     const leadData = {
//       name,
//       phone,
//       email: email || '',
//       source: source || 'manual',
//       status: status || 'new',
//       temperature: temperature || 'cold',
//       interestedCourses: interestedCourses || [],
//       assignedTo: req.user.role === 'crm' ? req.user._id : null,
//       notes: notes ? [{ content: notes, createdBy: req.user._id }] : [],
//     };
    
//     const lead = await Lead.create(leadData);
    
//     // Create notification for CRM user if assigned
//     if (lead.assignedTo) {
//       await Notification.create({
//         userId: lead.assignedTo,
//         title: '📝 New Lead Assigned',
//         message: `New lead: ${lead.name} has been assigned to you.`,
//         type: 'info',
//         link: `/crm/leads/${lead._id}`,
//       });
//     }
    
//     // Audit log
//     await AuditLog.create({
//       userId: req.user._id,
//       action: 'create_lead',
//       module: 'crm',
//       resourceId: lead._id,
//       result: 'success',
//       ip: req.ip,
//     });
    
//     res.status(201).json({
//       success: true,
//       message: 'Lead created successfully',
//       data: lead,
//     });
//   } catch (err) {
//     console.error('Error creating lead:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // PUT /api/crm/leads/:id - Update lead
// // ============================================
// router.put('/leads/:id', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const lead = await Lead.findById(req.params.id);
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     // Check permission
//     if (req.user.role === 'crm' && lead.assignedTo?.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ success: false, message: 'Access denied' });
//     }
    
//     const updates = req.body;
    
//     // If status is being updated to 'converted'
//     if (updates.status === 'converted' && lead.status !== 'converted') {
//       // Check if student already exists
//       let student = await User.findOne({ email: lead.email || updates.email });
      
//       if (!student && lead.email) {
//         // Create student user
//         const tempPassword = Math.random().toString(36).slice(-8);
//         const bcrypt = require('bcryptjs');
//         const hashedPassword = await bcrypt.hash(tempPassword, 12);
        
//         student = await User.create({
//           firstName: lead.name.split(' ')[0] || 'Student',
//           lastName: lead.name.split(' ').slice(1).join(' ') || '',
//           email: lead.email,
//           phone: lead.phone,
//           password: hashedPassword,
//           role: 'student',
//           status: 'active',
//           isVerified: true,
//           isEmailVerified: true,
//           hasPurchasedCourse: true,
//         });
//       }
      
//       if (student) {
//         // Create enrollment for the student
//         const enrollment = await Enrollment.create({
//           userId: student._id,
//           courseId: lead.interestedCourses?.[0] || updates.courseId,
//           status: 'active',
//           enrolledAt: new Date(),
//         });
        
//         lead.enrollmentId = enrollment._id;
//         lead.convertedAt = new Date();
        
//         // Create notification
//         await Notification.create({
//           userId: req.user._id,
//           title: '🎉 Lead Converted!',
//           message: `${lead.name} has been converted to a student.`,
//           type: 'success',
//           link: `/crm/leads/${lead._id}`,
//         });
        
//         await Notification.create({
//           userId: student._id,
//           title: '🎉 Welcome to SMaRT Simulator!',
//           message: `You have been enrolled in a course. Login with your email and password.`,
//           type: 'success',
//           link: `/student/my-courses`,
//         });
//       }
//     }
    
//     // Update lead fields
//     Object.keys(updates).forEach(key => {
//       if (key !== '_id' && key !== '__v') {
//         lead[key] = updates[key];
//       }
//     });
    
//     await lead.save();
    
//     res.json({
//       success: true,
//       message: 'Lead updated successfully',
//       data: lead,
//     });
//   } catch (err) {
//     console.error('Error updating lead:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // POST /api/crm/leads/:id/notes - Add note to lead
// // ============================================
// router.post('/leads/:id/notes', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const { content } = req.body;
//     const lead = await Lead.findById(req.params.id);
    
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     if (req.user.role === 'crm' && lead.assignedTo?.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ success: false, message: 'Access denied' });
//     }
    
//     lead.notes.push({
//       content,
//       createdBy: req.user._id,
//       createdAt: new Date(),
//     });
    
//     await lead.save();
    
//     res.json({
//       success: true,
//       message: 'Note added successfully',
//       data: lead.notes,
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // POST /api/crm/leads/:id/activity - Add activity to lead
// // ============================================
// router.post('/leads/:id/activity', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const { type, description, outcome, scheduledAt } = req.body;
//     const lead = await Lead.findById(req.params.id);
    
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     if (req.user.role === 'crm' && lead.assignedTo?.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ success: false, message: 'Access denied' });
//     }
    
//     lead.activities.push({
//       type: type || 'note',
//       description,
//       outcome,
//       scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
//       completedAt: new Date(),
//       createdBy: req.user._id,
//       createdAt: new Date(),
//     });
    
//     // Update follow-up date if scheduled
//     if (scheduledAt) {
//       lead.followUpDate = new Date(scheduledAt);
//     }
    
//     await lead.save();
    
//     res.json({
//       success: true,
//       message: 'Activity added successfully',
//       data: lead.activities,
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // POST /api/crm/leads/:id/assign - Assign lead to user
// // ============================================
// router.post('/leads/:id/assign', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const { assignedTo } = req.body;
//     const lead = await Lead.findById(req.params.id);
    
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     const user = await User.findById(assignedTo);
//     if (!user) {
//       return res.status(404).json({ success: false, message: 'User not found' });
//     }
    
//     lead.assignedTo = assignedTo;
//     await lead.save();
    
//     // Notification for assigned user
//     await Notification.create({
//       userId: assignedTo,
//       title: '📝 Lead Assigned',
//       message: `Lead: ${lead.name} has been assigned to you.`,
//       type: 'info',
//       link: `/crm/leads/${lead._id}`,
//     });
    
//     res.json({
//       success: true,
//       message: 'Lead assigned successfully',
//       data: lead,
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // DELETE /api/crm/leads/:id - Delete lead
// // ============================================
// router.delete('/leads/:id', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const lead = await Lead.findByIdAndDelete(req.params.id);
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     await AuditLog.create({
//       userId: req.user._id,
//       action: 'delete_lead',
//       module: 'crm',
//       resourceId: req.params.id,
//       result: 'success',
//       ip: req.ip,
//     });
    
//     res.json({ success: true, message: 'Lead deleted successfully' });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // GET /api/crm/pipeline - Get pipeline summary
// // ============================================
// router.get('/pipeline', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const query = req.user.role === 'crm' ? { assignedTo: req.user._id } : {};
    
//     const pipeline = await Lead.aggregate([
//       { $match: query },
//       { $group: { _id: '$status', count: { $sum: 1 } } },
//       { $sort: { count: -1 } }
//     ]);
    
//     // Get conversion metrics
//     const total = await Lead.countDocuments(query);
//     const converted = await Lead.countDocuments({ ...query, status: 'converted' });
    
//     // Get average time to convert (in days)
//     const avgConversionTime = await Lead.aggregate([
//       { $match: { ...query, status: 'converted', convertedAt: { $exists: true } } },
//       { $project: { 
//           days: { $divide: [{ $subtract: ['$convertedAt', '$createdAt'] }, 86400000] }
//         }
//       },
//       { $group: { _id: null, avg: { $avg: '$days' } } }
//     ]);
    
//     res.json({
//       success: true,
//       data: {
//         pipeline,
//         total,
//         converted,
//         conversionRate: total > 0 ? Math.round((converted / total) * 100) : 0,
//         avgConversionDays: avgConversionTime[0]?.avg?.toFixed(1) || 0,
//       },
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // GET /api/crm/leads/assignable-users - Get users to assign leads to
// // ============================================
// router.get('/assignable-users', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const users = await User.find({
//       role: { $in: ['crm', 'telecaller'] },
//       status: 'active'
//     }).select('firstName lastName email role');
    
//     res.json({
//       success: true,
//       data: users,
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// module.exports = router;












const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Course = require('../models/Course');
const { Lead, Enrollment, Payment, Notification, AuditLog } = require('../models');

// ============================================
// GET /api/crm/leads - Get all leads with filters
// ============================================
router.get('/leads', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 50, 
      search, 
      status, 
      temperature, 
      source,
      assignedTo,
      dateFrom,
      dateTo,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    const query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    
    if (status) query.status = status;
    if (temperature) query.temperature = temperature;
    if (source) query.source = source;
    if (assignedTo) query.assignedTo = assignedTo;
    if (dateFrom) query.createdAt = { $gte: new Date(dateFrom) };
    if (dateTo) query.createdAt = { ...query.createdAt, $lte: new Date(dateTo) };
    
    if (req.user.role === 'crm') {
      query.assignedTo = req.user._id;
    }
    
    const skip = (page - 1) * limit;
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const [leads, total] = await Promise.all([
      Lead.find(query)
        .populate('assignedTo', 'firstName lastName email avatar')
        .populate('interestedCourses', 'title thumbnail price')
        .populate('notes.createdBy', 'firstName lastName')
        .populate('activities.createdBy', 'firstName lastName')
        .populate('enrollmentId', 'status progress')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Lead.countDocuments(query),
    ]);
    
    const stats = {
      total: await Lead.countDocuments(query),
      new: await Lead.countDocuments({ ...query, status: 'new' }),
      contacted: await Lead.countDocuments({ ...query, status: 'contacted' }),
      followUp: await Lead.countDocuments({ ...query, status: 'follow_up' }),
      interested: await Lead.countDocuments({ ...query, status: 'interested' }),
      converted: await Lead.countDocuments({ ...query, status: 'converted' }),
      lost: await Lead.countDocuments({ ...query, status: 'lost' }),
    };
    
    res.json({
      success: true,
      data: leads,
      stats,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Error fetching leads:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// GET /api/crm/leads/:id - Get single lead
// ============================================
router.get('/leads/:id', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedTo', 'firstName lastName email avatar phone')
      .populate('interestedCourses', 'title thumbnail price description')
      .populate('notes.createdBy', 'firstName lastName avatar')
      .populate('activities.createdBy', 'firstName lastName')
      .populate('enrollmentId', 'status progress completedAt')
      .populate('enrollmentId.courseId', 'title')
      .populate('enrollmentId.paymentId', 'amount status invoiceNumber');
    
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    
    if (req.user.role === 'crm' && lead.assignedTo?._id?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    res.json({
      success: true,
      data: lead,
    });
  } catch (err) {
    console.error('Error fetching lead:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// POST /api/crm/leads - Create new lead
// ============================================
router.post('/leads', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { name, phone, email, source, status, temperature, notes, interestedCourses } = req.body;
    
    const existingLead = await Lead.findOne({ phone });
    if (existingLead) {
      return res.status(400).json({ 
        success: false, 
        message: 'Lead with this phone number already exists' 
      });
    }
    
    const leadData = {
      name,
      phone,
      email: email || '',
      source: source || 'manual',
      status: status || 'new',
      temperature: temperature || 'cold',
      interestedCourses: interestedCourses || [],
      assignedTo: req.user.role === 'crm' ? req.user._id : null,
    };
    
    if (notes) {
      leadData.notes = [{ content: notes, createdBy: req.user._id, createdAt: new Date() }];
    }
    
    const lead = await Lead.create(leadData);
    
    if (lead.assignedTo) {
      await Notification.create({
        userId: lead.assignedTo,
        title: '📝 New Lead Assigned',
        message: `New lead: ${lead.name} has been assigned to you.`,
        type: 'info',
        link: `/crm/leads/${lead._id}`,
      });
    }
    
    await AuditLog.create({
      userId: req.user._id,
      action: 'create_lead',
      module: 'crm',
      resourceId: lead._id,
      result: 'success',
      ip: req.ip,
    });
    
    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: lead,
    });
  } catch (err) {
    console.error('Error creating lead:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// PUT /api/crm/leads/:id - Update lead
// ============================================
// router.put('/leads/:id', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const lead = await Lead.findById(req.params.id);
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     if (req.user.role === 'crm' && lead.assignedTo?.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ success: false, message: 'Access denied' });
//     }
    
//     const updates = req.body;
//     let generatedPassword = null;
    
//     // ============================================
//     // Handle Conversion
//     // ============================================
//     if (updates.status === 'converted' && lead.status !== 'converted') {
      
//       // Check if student exists
//       let student = null;
//       if (lead.email) {
//         student = await User.findOne({ email: lead.email });
//       }
      
//       if (!student && lead.phone) {
//         student = await User.findOne({ phone: lead.phone });
//       }
      
//       if (!student) {
//         // Generate password
//         const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
//         let password = '';
//         for (let i = 0; i < 10; i++) {
//           password += chars.charAt(Math.floor(Math.random() * chars.length));
//         }
//         generatedPassword = password;
        
//         const bcrypt = require('bcryptjs');
//         const hashedPassword = await bcrypt.hash(password, 12);
        
//         const nameParts = lead.name ? lead.name.split(' ') : ['Student'];
//         const firstName = nameParts[0] || 'Student';
//         const lastName = nameParts.slice(1).join(' ') || '';
        
//         student = await User.create({
//           firstName: firstName,
//           lastName: lastName || 'Student',
//           email: lead.email || `student_${Date.now()}@temp.com`,
//           phone: lead.phone,
//           password: hashedPassword,
//           role: 'student',
//           status: 'active',
//           isVerified: true,
//           isEmailVerified: true,
//           hasPurchasedCourse: true,
//         });
//       }
      
//       if (student) {
//         let courseId = null;
//         if (lead.interestedCourses && lead.interestedCourses.length > 0) {
//           courseId = lead.interestedCourses[0];
//         } else if (updates.courseId) {
//           courseId = updates.courseId;
//         }
        
//         if (courseId) {
//           const enrollment = await Enrollment.create({
//             userId: student._id,
//             courseId: courseId,
//             status: 'active',
//             enrolledAt: new Date(),
//           });
//           lead.enrollmentId = enrollment._id;
//         }
        
//         lead.convertedAt = new Date();
//         lead.studentId = student._id;
        
//         await Notification.create({
//           userId: req.user._id,
//           title: '🎉 Lead Converted!',
//           message: `${lead.name} has been converted to a student. ${generatedPassword ? `Password: ${generatedPassword}` : ''}`,
//           type: 'success',
//           link: `/crm/leads/${lead._id}`,
//         });
        
//         await Notification.create({
//           userId: student._id,
//           title: '🎉 Welcome to SMaRT Simulator!',
//           message: `Your account has been created. ${generatedPassword ? `Your temporary password: ${generatedPassword}` : 'Please login with your email.'}`,
//           type: 'success',
//           link: `/student/my-courses`,
//         });
//       }
//     }
    
//     // Update lead fields
//     const allowedUpdates = [
//       'name', 'phone', 'email', 'source', 'status', 
//       'temperature', 'followUpDate', 'interestedCourses'
//     ];
    
//     allowedUpdates.forEach(key => {
//       if (updates[key] !== undefined) {
//         lead[key] = updates[key];
//       }
//     });
    
//     await lead.save();
    
//     res.json({
//       success: true,
//       message: 'Lead updated successfully',
//       data: lead,
//       generatedPassword: generatedPassword,
//     });
//   } catch (err) {
//     console.error('Error updating lead:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });







// PUT /api/crm/leads/:id - Update lead (with conversion)
// PUT /api/crm/leads/:id - Update lead (with conversion)
router.put('/leads/:id', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    
    if (req.user.role === 'crm' && lead.assignedTo?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    const updates = req.body;
    let generatedPassword = null;
    
    // ============================================
    // Handle Conversion
    // ============================================
    if (updates.status === 'converted' && lead.status !== 'converted') {
      
      let student = null;
      if (lead.email) {
        student = await User.findOne({ email: lead.email });
      }
      
      if (!student && lead.phone) {
        student = await User.findOne({ phone: lead.phone });
      }
      
      if (!student) {
        // Generate password (no special chars to avoid login issues)
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let password = '';
        for (let i = 0; i < 10; i++) {
          password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        generatedPassword = password;
        
        const nameParts = lead.name ? lead.name.split(' ') : ['Student'];
        const firstName = nameParts[0] || 'Student';
        const lastName = nameParts.slice(1).join(' ') || '';
        
        // Let the User model hash the password via pre-save hook
        student = await User.create({
          firstName: firstName,
          lastName: lastName || 'Student',
          email: lead.email || `student_${Date.now()}@temp.com`,
          phone: lead.phone,
          password: password,
          role: 'student',
          status: 'active',
          isVerified: true,
          isEmailVerified: true,
          hasPurchasedCourse: true,
          panel: 'student',
        });
        
        console.log('✅ Student created:', student.email, 'Password:', password);
        
        // Send email with password
        try {
          const sendEmail = require('../utils/email');
          await sendEmail({
            to: student.email,
            subject: 'Welcome to SMaRT Simulator - Your Account Credentials',
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; border-radius: 8px;">
                <div style="text-align: center; padding: 20px 0;">
                  <h1 style="color: #6366f1;">🎉 Welcome to SMaRT Simulator!</h1>
                </div>
                <div style="background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <p style="font-size: 16px; color: #374151;">Hello ${student.firstName},</p>
                  <p style="font-size: 16px; color: #374151;">Your account has been created successfully.</p>
                  <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 20px 0;">
                    <p style="margin: 5px 0;"><strong>Email:</strong> ${student.email}</p>
                    <p style="margin: 5px 0;"><strong>Password:</strong> <code style="background-color: #e5e7eb; padding: 2px 8px; border-radius: 4px;">${password}</code></p>
                  </div>
                  <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" style="display: inline-block; background-color: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 20px;">
                    Login Now
                  </a>
                </div>
              </div>
            `,
          });
        } catch (emailErr) {
          console.error('Email send error:', emailErr);
        }
      }
      
      if (student) {
        // Create enrollment if course exists
        let courseId = null;
        if (lead.interestedCourses && lead.interestedCourses.length > 0) {
          courseId = lead.interestedCourses[0];
        } else if (updates.courseId) {
          courseId = updates.courseId;
        }
        
        if (courseId) {
          const enrollment = await Enrollment.create({
            userId: student._id,
            courseId: courseId,
            status: 'active',
            enrolledAt: new Date(),
          });
          lead.enrollmentId = enrollment._id;
        }
        
        lead.convertedAt = new Date();
        lead.studentId = student._id;
        
        // Notifications
        await Notification.create({
          userId: req.user._id,
          title: '🎉 Lead Converted!',
          message: `${lead.name} has been converted to a student. Password: ${generatedPassword}`,
          type: 'success',
          link: `/crm/leads/${lead._id}`,
        });
        
        await Notification.create({
          userId: student._id,
          title: '🎉 Welcome to SMaRT Simulator!',
          message: `Your account has been created. Please login with your email and the password provided.`,
          type: 'success',
          link: `/student/my-courses`,
        });
      }
    }
    
    // Update lead fields
    const allowedUpdates = [
      'name', 'phone', 'email', 'source', 'status', 
      'temperature', 'followUpDate', 'interestedCourses'
    ];
    
    allowedUpdates.forEach(key => {
      if (updates[key] !== undefined) {
        lead[key] = updates[key];
      }
    });
    
    await lead.save();
    
    res.json({
      success: true,
      message: 'Lead updated successfully',
      data: lead,
      generatedPassword: generatedPassword,
    });
  } catch (err) {
    console.error('Error updating lead:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});



// ============================================
// DELETE /api/crm/leads/:id - Delete lead
// ============================================
router.delete('/leads/:id', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    
    await AuditLog.create({
      userId: req.user._id,
      action: 'delete_lead',
      module: 'crm',
      resourceId: req.params.id,
      result: 'success',
      ip: req.ip,
    });
    
    res.json({ success: true, message: 'Lead deleted successfully' });
  } catch (err) {
    console.error('Error deleting lead:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// GET /api/crm/pipeline - Get pipeline summary
// ============================================
router.get('/pipeline', protect, authorize('crm', 'super_admin', 'sub_admin'), async (req, res) => {
  try {
    const query = req.user.role === 'crm' ? { assignedTo: req.user._id } : {};
    
    const pipeline = await Lead.aggregate([
      { $match: query },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    const total = await Lead.countDocuments(query);
    const converted = await Lead.countDocuments({ ...query, status: 'converted' });
    
    res.json({
      success: true,
      data: {
        pipeline,
        total,
        converted,
        conversionRate: total > 0 ? Math.round((converted / total) * 100) : 0,
      },
    });
  } catch (err) {
    console.error('Error fetching pipeline:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;