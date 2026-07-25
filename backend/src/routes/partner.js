// // const express = require('express');
// // const router = express.Router();
// // const { protect, authorize } = require('../middleware/auth');

// // const modelMap = {
// //   ads: 'Ad', categories: 'Category', roles: 'Role', permissions: 'Permission',
// //   audit: 'AuditLog', hr: 'Employee', crm: 'Lead', telecaller: 'Lead',
// //   partner: null, liveSessions: 'LiveSession', forum: 'ForumPost', tickets: 'Ticket',
// //   coupons: 'Coupon', tenants: 'Tenant', reports: null, settings: 'Settings',
// //   dashboard: null, enrollments: 'Enrollment', assessments: 'Assessment'
// // };

// // const getModel = (name) => {
// //   try {
// //     if (!name) return null;
// //     const models = require('../models');
// //     if (models[name]) return models[name];
// //     if (name === 'Course') return require('../models/Course');
// //     if (name === 'User') return require('../models/User');
// //     return null;
// //   } catch { return null; }
// // };

// // router.get('/', protect, async (req, res) => {
// //   try {
// //     const Model = getModel(modelMap['partner']);
// //     if (!Model) return res.json({ success: true, data: [], message: 'Module available' });
// //     const { page=1, limit=20, search, status } = req.query;
// //     const query = {};
// //     if (status) query.status = status;
// //     const [data, total] = await Promise.all([
// //       Model.find(query).sort('-createdAt').skip((Number(page)-1)*Number(limit)).limit(Number(limit)).lean(),
// //       Model.countDocuments(query)
// //     ]);
// //     res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total/Number(limit)) } });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // router.get('/:id', protect, async (req, res) => {
// //   try {
// //     const Model = getModel(modelMap['partner']);
// //     if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
// //     const item = await Model.findById(req.params.id).lean();
// //     if (!item) return res.status(404).json({ success: false, message: 'Not found' });
// //     res.json({ success: true, data: item });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // router.post('/', protect, async (req, res) => {
// //   try {
// //     const Model = getModel(modelMap['partner']);
// //     if (!Model) return res.status(400).json({ success: false, message: 'Not implemented' });
// //     const item = await Model.create({ ...req.body, createdBy: req.user._id });
// //     res.status(201).json({ success: true, data: item });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // router.put('/:id', protect, async (req, res) => {
// //   try {
// //     const Model = getModel(modelMap['partner']);
// //     if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
// //     const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
// //     if (!item) return res.status(404).json({ success: false, message: 'Not found' });
// //     res.json({ success: true, data: item });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // router.delete('/:id', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
// //   try {
// //     const Model = getModel(modelMap['partner']);
// //     if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
// //     await Model.findByIdAndDelete(req.params.id);
// //     res.json({ success: true, message: 'Deleted' });
// //   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// // });

// // module.exports = router;






// const express = require('express');
// const router = express.Router();
// const { protect, authorize } = require('../middleware/auth');
// const User = require('../models/User');
// const Course = require('../models/Course');
// const { 
//   Enrollment, 
//   Certificate, 
//   Notification, 
//   PartnerPlan, 
//   PartnerLead, 
//   PartnerAdmission,
//   Payment,
//   AuditLog
// } = require('../models');

// // ============================================
// // PLAN MANAGEMENT
// // ============================================

// // GET /api/partner/plan - Get partner's current plan
// router.get('/plan', protect, authorize('partner'), async (req, res) => {
//   try {
//     let plan = await PartnerPlan.findOne({ partnerId: req.user._id });
    
//     if (!plan) {
//       // Create default trial plan
//       plan = await PartnerPlan.create({
//         partnerId: req.user._id,
//         plan: 'trial',
//         maxCourses: 1,
//         price: 0,
//         startDate: new Date(),
//         endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
//         isTrial: true,
//         trialEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
//         features: {
//           courseManagement: true,
//           studentManagement: true,
//           certificateGeneration: true,
//           emailCampaigns: false,
//           analytics: false,
//           support: true,
//           customBranding: false,
//           apiAccess: false,
//         },
//         status: 'active',
//       });
//     }
    
//     res.json({
//       success: true,
//       data: plan,
//     });
//   } catch (err) {
//     console.error('Error fetching plan:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // POST /api/partner/plan/upgrade - Upgrade partner plan
// router.post('/plan/upgrade', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { planType, paymentId } = req.body;
    
//     const planConfigs = {
//       prime: { 
//         maxCourses: 2, 
//         price: 999, 
//         label: 'Prime',
//         features: {
//           courseManagement: true,
//           studentManagement: true,
//           certificateGeneration: true,
//           emailCampaigns: false,
//           analytics: false,
//           support: true,
//           customBranding: false,
//           apiAccess: false,
//         }
//       },
//       upgrade: { 
//         maxCourses: 4, 
//         price: 1999, 
//         label: 'Upgrade',
//         features: {
//           courseManagement: true,
//           studentManagement: true,
//           certificateGeneration: true,
//           emailCampaigns: true,
//           analytics: false,
//           support: true,
//           customBranding: false,
//           apiAccess: false,
//         }
//       },
//       premium: { 
//         maxCourses: 9999, 
//         price: 4999, 
//         label: 'Premium',
//         features: {
//           courseManagement: true,
//           studentManagement: true,
//           certificateGeneration: true,
//           emailCampaigns: true,
//           analytics: true,
//           support: true,
//           customBranding: true,
//           apiAccess: true,
//         }
//       },
//     };
    
//     const config = planConfigs[planType];
//     if (!config) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Invalid plan type. Choose: prime, upgrade, premium' 
//       });
//     }
    
//     // Check if partner already has a plan
//     const existingPlan = await PartnerPlan.findOne({ partnerId: req.user._id });
    
//     let plan;
//     if (existingPlan) {
//       // Update existing plan
//       plan = await PartnerPlan.findOneAndUpdate(
//         { partnerId: req.user._id },
//         {
//           plan: planType,
//           maxCourses: config.maxCourses,
//           price: config.price,
//           startDate: new Date(),
//           endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
//           features: config.features,
//           status: 'active',
//           isTrial: false,
//           trialEndDate: null,
//           paymentId: paymentId || null,
//         },
//         { new: true }
//       );
//     } else {
//       // Create new plan
//       plan = await PartnerPlan.create({
//         partnerId: req.user._id,
//         plan: planType,
//         maxCourses: config.maxCourses,
//         price: config.price,
//         startDate: new Date(),
//         endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
//         features: config.features,
//         status: 'active',
//         isTrial: false,
//         paymentId: paymentId || null,
//       });
//     }
    
//     // Create notification
//     await Notification.create({
//       userId: req.user._id,
//       title: '🚀 Plan Upgraded!',
//       message: `Your plan has been upgraded to ${config.label}. You can now create up to ${config.maxCourses} courses.`,
//       type: 'success',
//       link: '/partner/plan',
//     });
    
//     // Audit log
//     await AuditLog.create({
//       userId: req.user._id,
//       action: 'upgrade_plan',
//       module: 'partner',
//       resourceId: plan._id,
//       result: 'success',
//       ip: req.ip,
//     });
    
//     res.json({
//       success: true,
//       message: `Successfully upgraded to ${config.label} plan!`,
//       data: plan,
//     });
//   } catch (err) {
//     console.error('Error upgrading plan:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // LEAD MANAGEMENT
// // ============================================

// // GET /api/partner/leads - Get all leads
// // router.get('/leads', protect, authorize('partner'), async (req, res) => {
// //   try {
// //     const { page = 1, limit = 20, status, temperature, search } = req.query;
// //     const query = { partnerId: req.user._id };
    
// //     if (status) query.status = status;
// //     if (temperature) query.temperature = temperature;
    
// //     if (search) {
// //       query.$or = [
// //         { firstName: { $regex: search, $options: 'i' } },
// //         { lastName: { $regex: search, $options: 'i' } },
// //         { email: { $regex: search, $options: 'i' } },
// //         { phone: { $regex: search, $options: 'i' } },
// //       ];
// //     }
    
// //     const skip = (page - 1) * limit;
// //     const [leads, total] = await Promise.all([
// //       PartnerLead.find(query)
// //         .populate('interestedCourse', 'title thumbnail price')
// //         .populate('studentId', 'firstName lastName email avatar')
// //         .populate('communicationHistory.createdBy', 'firstName lastName')
// //         .populate('notes.createdBy', 'firstName lastName')
// //         .sort('-createdAt')
// //         .skip(skip)
// //         .limit(Number(limit)),
// //       PartnerLead.countDocuments(query),
// //     ]);
    
// //     // Get stats
// //     const stats = {
// //       total: await PartnerLead.countDocuments({ partnerId: req.user._id }),
// //       new: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'new' }),
// //       contacted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'contacted' }),
// //       followUp: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'follow_up' }),
// //       interested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'interested' }),
// //       converted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'converted' }),
// //       notInterested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'not_interested' }),
// //       lost: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'lost' }),
// //     };
    
// //     res.json({
// //       success: true,
// //       data: leads,
// //       stats,
// //       pagination: {
// //         total,
// //         page: Number(page),
// //         limit: Number(limit),
// //         pages: Math.ceil(total / limit),
// //       },
// //     });
// //   } catch (err) {
// //     console.error('Error fetching leads:', err);
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // });







// // GET /api/partner/leads - Get all leads
// router.get('/leads', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { page = 1, limit = 20, status, temperature, search } = req.query;
//     const query = { partnerId: req.user._id };
    
//     if (status) query.status = status;
//     if (temperature) query.temperature = temperature;
    
//     if (search) {
//       query.$or = [
//         { firstName: { $regex: search, $options: 'i' } },
//         { lastName: { $regex: search, $options: 'i' } },
//         { email: { $regex: search, $options: 'i' } },
//         { phone: { $regex: search, $options: 'i' } },
//       ];
//     }
    
//     const skip = (page - 1) * limit;
//     const [leads, total] = await Promise.all([
//       PartnerLead.find(query)
//         .select('-password') // Exclude password from response
//         .populate('interestedCourse', 'title thumbnail price')
//         .populate('studentId', 'firstName lastName email avatar')
//         .populate('communicationHistory.createdBy', 'firstName lastName')
//         .populate('notes.createdBy', 'firstName lastName')
//         .sort('-createdAt')
//         .skip(skip)
//         .limit(Number(limit)),
//       PartnerLead.countDocuments(query),
//     ]);
    
//     // Get stats
//     const stats = {
//       total: await PartnerLead.countDocuments({ partnerId: req.user._id }),
//       new: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'new' }),
//       contacted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'contacted' }),
//       followUp: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'follow_up' }),
//       interested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'interested' }),
//       converted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'converted' }),
//       notInterested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'not_interested' }),
//       lost: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'lost' }),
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

// // GET /api/partner/leads/stats - Get lead stats only
// router.get('/leads/stats', protect, authorize('partner'), async (req, res) => {
//   try {
//     const stats = {
//       total: await PartnerLead.countDocuments({ partnerId: req.user._id }),
//       new: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'new' }),
//       contacted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'contacted' }),
//       followUp: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'follow_up' }),
//       interested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'interested' }),
//       converted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'converted' }),
//       notInterested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'not_interested' }),
//       lost: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'lost' }),
//     };
    
//     res.json({
//       success: true,
//       data: stats,
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // POST /api/partner/leads - Create new lead
// // router.post('/leads', protect, authorize('partner'), async (req, res) => {
// //   try {
// //     const leadData = {
// //       ...req.body,
// //       partnerId: req.user._id,
// //     };
    
// //     const lead = await PartnerLead.create(leadData);
    
// //     // Create notification
// //     await Notification.create({
// //       userId: req.user._id,
// //       title: '📝 New Lead Added',
// //       message: `New lead: ${lead.firstName} ${lead.lastName}`,
// //       type: 'info',
// //       link: `/partner/leads/${lead._id}`,
// //     });
    
// //     res.status(201).json({
// //       success: true,
// //       message: 'Lead created successfully',
// //       data: lead,
// //     });
// //   } catch (err) {
// //     console.error('Error creating lead:', err);
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // });





// // ============================================
// // LEAD MANAGEMENT
// // ============================================

// // POST /api/partner/leads - Create new lead
// // ============================================
// // LEAD MANAGEMENT
// // ============================================

// // POST /api/partner/leads - Create new lead
// // POST /api/partner/leads - Create new lead
// // router.post('/leads', protect, authorize('partner'), async (req, res) => {
// //   try {
// //     const { password, ...leadData } = req.body;
    
// //     // Validate password
// //     if (!password || password.length < 6) {
// //       return res.status(400).json({ 
// //         success: false, 
// //         message: 'Password must be at least 6 characters long' 
// //       });
// //     }
    
// //     // Store password temporarily (will be used when converting)
// //     const lead = await PartnerLead.create({
// //       ...leadData,
// //       partnerId: req.user._id,
// //       password: password, // Store temporarily for conversion
// //     });
    
// //     // Create notification
// //     await Notification.create({
// //       userId: req.user._id,
// //       title: '📝 New Lead Added',
// //       message: `New lead: ${lead.firstName} ${lead.lastName}`,
// //       type: 'info',
// //       link: `/partner/leads/${lead._id}`,
// //     });
    
// //     // Return lead without password
// //     const leadResponse = lead.toObject();
// //     delete leadResponse.password;
    
// //     res.status(201).json({
// //       success: true,
// //       message: 'Lead created successfully',
// //       data: leadResponse,
// //     });
// //   } catch (err) {
// //     console.error('Error creating lead:', err);
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // });

// router.post('/leads', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { password, ...leadData } = req.body;

//     console.log('INCOMING BODY:', req.body); // is password even arriving?

//     if (!password || password.length < 6) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Password must be at least 6 characters long' 
//       });
//     }
    
//     const lead = await PartnerLead.create({
//       ...leadData,
//       partnerId: req.user._id,
//       password: password,
//     });

//     console.log('SAVED LEAD:', lead); // does the saved doc have password?

//     const leadResponse = lead.toObject();
//     delete leadResponse.password;
    
//     res.status(201).json({
//       success: true,
//       message: 'Lead created successfully',
//       data: leadResponse,
//     });
//   } catch (err) {
//     console.error('Error creating lead:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // PUT /api/partner/leads/:id - Update lead
// // PUT /api/partner/leads/:id - Update lead
// // PUT /api/partner/leads/:id - Update lead
// // PUT /api/partner/leads/:id - Update lead
// router.put('/leads/:id', protect, authorize('partner'), async (req, res) => {
//   try {
//     // ============================================
//     // IMPORTANT: Use .select('+password') to retrieve the password
//     // ============================================
//     const lead = await PartnerLead.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     }).select('+password'); // This ensures we get the password field
    
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     const updates = req.body;
//     const bcrypt = require('bcryptjs');
    
//     // If status is being updated to 'converted' and not already converted
//     if (updates.status === 'converted' && lead.status !== 'converted') {
      
//       // Check if student already exists with this email
//       let student = await User.findOne({ email: lead.email });
      
//       if (!student) {
//         const plainPassword = lead.password || 'Default@123';

//         // Do NOT hash here — User schema's pre('save') hook already hashes
//         // password automatically. Hashing it here too double-hashes it,
//         // which breaks login.
//         student = await User.create({
//           firstName: lead.firstName,
//           lastName: lead.lastName,
//           email: lead.email,
//           phone: lead.phone,
//           password: plainPassword,
//           role: 'student',
//           status: 'active',
//           isVerified: true,
//           isEmailVerified: true,
//           hasPurchasedCourse: true,
//           panel: 'student',
//         });
//       }
      
//       // Create admission
//       const admission = await PartnerAdmission.create({
//         partnerId: req.user._id,
//         studentId: student._id,
//         leadId: lead._id,
//         firstName: lead.firstName,
//         lastName: lead.lastName,
//         email: lead.email,
//         phone: lead.phone,
//         courseId: lead.interestedCourse,
//         courseName: lead.interestedCourse ? (await Course.findById(lead.interestedCourse)).title : null,
//         status: 'active',
//         admissionDate: new Date(),
//       });
      
//       lead.studentId = student._id;
//       lead.admissionId = admission._id;
//       lead.convertedAt = new Date();
      
//       // Clear the temporary password after conversion
//       lead.password = undefined;
      
//       // Create notification for partner
//       await Notification.create({
//         userId: req.user._id,
//         title: '🎉 Lead Converted!',
//         message: `${lead.firstName} ${lead.lastName} has been converted successfully. Password has been set.`,
//         type: 'success',
//         link: `/partner/admissions/${admission._id}`,
//       });
      
//       // Create notification for student (welcome)
//       await Notification.create({
//         userId: student._id,
//         title: '🎉 Welcome to SMaRT Simulator!',
//         message: `You have been enrolled in ${admission.courseName || 'a course'}. Login with your email and the password provided.`,
//         type: 'success',
//         link: `/student/my-courses`,
//       });
//     }
    
//     // Update lead fields (excluding password)
//     const { password, ...safeUpdates } = updates;
//     Object.keys(safeUpdates).forEach(key => {
//       if (key !== '_id' && key !== 'partnerId' && key !== 'password') {
//         lead[key] = safeUpdates[key];
//       }
//     });
    
//     lead.lastContactedAt = new Date();
//     await lead.save();
    
//     // Return lead without password
//     const leadResponse = lead.toObject();
//     delete leadResponse.password;
    
//     res.json({
//       success: true,
//       message: 'Lead updated successfully',
//       data: leadResponse,
//     });
//   } catch (err) {
//     console.error('Error updating lead:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/partner/leads/:id - Get single lead
// router.get('/leads/:id', protect, authorize('partner'), async (req, res) => {
//   try {
//     const lead = await PartnerLead.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     })
//       .populate('interestedCourse', 'title thumbnail price description')
//       .populate('studentId', 'firstName lastName email phone avatar')
//       .populate('communicationHistory.createdBy', 'firstName lastName')
//       .populate('notes.createdBy', 'firstName lastName')
//       .populate('admissionId', 'firstName lastName status progress');
    
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     res.json({
//       success: true,
//       data: lead,
//     });
//   } catch (err) {
//     console.error('Error fetching lead:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // PUT /api/partner/leads/:id - Update lead
// // router.put('/leads/:id', protect, authorize('partner'), async (req, res) => {
// //   try {
// //     const lead = await PartnerLead.findOne({
// //       _id: req.params.id,
// //       partnerId: req.user._id,
// //     });
    
// //     if (!lead) {
// //       return res.status(404).json({ success: false, message: 'Lead not found' });
// //     }
    
// //     const updates = req.body;
    
// //     // If status is being updated to 'converted', handle conversion
// //     if (updates.status === 'converted' && lead.status !== 'converted') {
// //       // Check if student already exists
// //       let student = await User.findOne({ email: lead.email });
      
// //       if (!student) {
// //         // Create student user
// //         student = await User.create({
// //           firstName: lead.firstName,
// //           lastName: lead.lastName,
// //           email: lead.email,
// //           phone: lead.phone,
// //           password: Math.random().toString(36).slice(-8),
// //           role: 'student',
// //           status: 'active',
// //           isVerified: true,
// //           isEmailVerified: true,
// //           hasPurchasedCourse: true,
// //         });
// //       }
      
// //       // Create admission
// //       const admission = await PartnerAdmission.create({
// //         partnerId: req.user._id,
// //         studentId: student._id,
// //         leadId: lead._id,
// //         firstName: lead.firstName,
// //         lastName: lead.lastName,
// //         email: lead.email,
// //         phone: lead.phone,
// //         courseId: lead.interestedCourse,
// //         courseName: lead.interestedCourse ? (await Course.findById(lead.interestedCourse)).title : null,
// //         status: 'active',
// //         admissionDate: new Date(),
// //       });
      
// //       lead.studentId = student._id;
// //       lead.admissionId = admission._id;
// //       lead.convertedAt = new Date();
      
// //       // Create notification for partner
// //       await Notification.create({
// //         userId: req.user._id,
// //         title: '🎉 Lead Converted!',
// //         message: `${lead.firstName} ${lead.lastName} has been converted successfully.`,
// //         type: 'success',
// //         link: `/partner/admissions/${admission._id}`,
// //       });
// //     }
    
// //     // Update lead fields
// //     Object.keys(updates).forEach(key => {
// //       if (key !== '_id' && key !== 'partnerId') {
// //         lead[key] = updates[key];
// //       }
// //     });
    
// //     lead.lastContactedAt = new Date();
// //     await lead.save();
    
// //     res.json({
// //       success: true,
// //       message: 'Lead updated successfully',
// //       data: lead,
// //     });
// //   } catch (err) {
// //     console.error('Error updating lead:', err);
// //     res.status(500).json({ success: false, message: err.message });
// //   }
// // });

// // POST /api/partner/leads/:id/communication - Add communication
// router.post('/leads/:id/communication', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { type, subject, message, status } = req.body;
    
//     const lead = await PartnerLead.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     });
    
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     lead.communicationHistory.push({
//       type: type || 'call',
//       subject: subject || 'Communication',
//       message: message || '',
//       sentAt: new Date(),
//       status: status || 'sent',
//       createdBy: req.user._id,
//     });
    
//     lead.lastContactedAt = new Date();
//     lead.callCount = (lead.callCount || 0) + 1;
    
//     // If follow-up is needed
//     if (req.body.followUpDate) {
//       lead.followUpDate = new Date(req.body.followUpDate);
//     }
    
//     if (req.body.followUpNotes) {
//       lead.followUpNotes = req.body.followUpNotes;
//     }
    
//     await lead.save();
    
//     res.json({
//       success: true,
//       message: 'Communication added successfully',
//       data: lead,
//     });
//   } catch (err) {
//     console.error('Error adding communication:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // POST /api/partner/leads/:id/notes - Add note
// router.post('/leads/:id/notes', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { content } = req.body;
    
//     if (!content) {
//       return res.status(400).json({ success: false, message: 'Note content is required' });
//     }
    
//     const lead = await PartnerLead.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     });
    
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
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
//     console.error('Error adding note:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // ADMISSION MANAGEMENT
// // ============================================

// // GET /api/partner/admissions - Get all admissions
// router.get('/admissions', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { page = 1, limit = 20, status, search } = req.query;
//     const query = { partnerId: req.user._id };
    
//     if (status) query.status = status;
    
//     if (search) {
//       query.$or = [
//         { firstName: { $regex: search, $options: 'i' } },
//         { lastName: { $regex: search, $options: 'i' } },
//         { email: { $regex: search, $options: 'i' } },
//         { phone: { $regex: search, $options: 'i' } },
//       ];
//     }
    
//     const skip = (page - 1) * limit;
//     const [admissions, total] = await Promise.all([
//       PartnerAdmission.find(query)
//         .populate('studentId', 'firstName lastName email phone avatar')
//         .populate('courseId', 'title thumbnail description')
//         .populate('certificateId', 'certificateId pdfUrl qrCode verificationUrl')
//         .populate('paymentId', 'amount invoiceNumber status')
//         .sort('-admissionDate')
//         .skip(skip)
//         .limit(Number(limit)),
//       PartnerAdmission.countDocuments(query),
//     ]);
    
//     // Get stats
//     const stats = {
//       total: await PartnerAdmission.countDocuments({ partnerId: req.user._id }),
//       active: await PartnerAdmission.countDocuments({ partnerId: req.user._id, status: 'active' }),
//       inProgress: await PartnerAdmission.countDocuments({ partnerId: req.user._id, status: 'in_progress' }),
//       completed: await PartnerAdmission.countDocuments({ partnerId: req.user._id, status: 'completed' }),
//       dropped: await PartnerAdmission.countDocuments({ partnerId: req.user._id, status: 'dropped' }),
//       certificatesIssued: await PartnerAdmission.countDocuments({ 
//         partnerId: req.user._id, 
//         certificateIssued: true 
//       }),
//     };
    
//     res.json({
//       success: true,
//       data: admissions,
//       stats,
//       pagination: {
//         total,
//         page: Number(page),
//         limit: Number(limit),
//         pages: Math.ceil(total / limit),
//       },
//     });
//   } catch (err) {
//     console.error('Error fetching admissions:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/partner/admissions/:id - Get single admission
// router.get('/admissions/:id', protect, authorize('partner'), async (req, res) => {
//   try {
//     const admission = await PartnerAdmission.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     })
//       .populate('studentId', 'firstName lastName email phone avatar')
//       .populate('courseId', 'title thumbnail description sections')
//       .populate('certificateId', 'certificateId pdfUrl qrCode verificationUrl')
//       .populate('paymentId', 'amount invoiceNumber status paidAt')
//       .populate('notes.createdBy', 'firstName lastName')
//       .populate('leadId', 'firstName lastName email phone');
    
//     if (!admission) {
//       return res.status(404).json({ success: false, message: 'Admission not found' });
//     }
    
//     res.json({
//       success: true,
//       data: admission,
//     });
//   } catch (err) {
//     console.error('Error fetching admission:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // PUT /api/partner/admissions/:id - Update admission
// router.put('/admissions/:id', protect, authorize('partner'), async (req, res) => {
//   try {
//     const admission = await PartnerAdmission.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     });
    
//     if (!admission) {
//       return res.status(404).json({ success: false, message: 'Admission not found' });
//     }
    
//     const updates = req.body;
    
//     // If status is being updated to 'completed'
//     if (updates.status === 'completed' && admission.status !== 'completed') {
//       admission.completedAt = new Date();
      
//       // Auto-generate certificate if enabled
//       if (updates.generateCertificate !== false) {
//         try {
//           const certController = require('../controllers/certificateController');
//           const certificate = await certController.autoIssueCertificate(
//             admission.studentId,
//             admission.courseId
//           );
          
//           if (certificate) {
//             admission.certificateId = certificate._id;
//             admission.certificateIssued = true;
//             admission.certificateIssuedAt = new Date();
            
//             await Notification.create({
//               userId: req.user._id,
//               title: '📜 Certificate Issued!',
//               message: `Certificate issued to ${admission.firstName} ${admission.lastName}`,
//               type: 'success',
//               link: `/partner/admissions/${admission._id}`,
//             });
//           }
//         } catch (err) {
//           console.error('Error generating certificate:', err);
//         }
//       }
//     }
    
//     Object.keys(updates).forEach(key => {
//       if (key !== '_id' && key !== 'partnerId' && key !== 'generateCertificate') {
//         admission[key] = updates[key];
//       }
//     });
    
//     await admission.save();
    
//     res.json({
//       success: true,
//       message: 'Admission updated successfully',
//       data: admission,
//     });
//   } catch (err) {
//     console.error('Error updating admission:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // CERTIFICATE MANAGEMENT
// // ============================================

// // POST /api/partner/admissions/:id/generate-certificate
// router.post('/admissions/:id/generate-certificate', protect, authorize('partner'), async (req, res) => {
//   try {
//     const admission = await PartnerAdmission.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     });
    
//     if (!admission) {
//       return res.status(404).json({ success: false, message: 'Admission not found' });
//     }
    
//     if (admission.status !== 'completed') {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Student has not completed the course yet' 
//       });
//     }
    
//     if (admission.certificateIssued) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Certificate already issued' 
//       });
//     }
    
//     // Generate certificate
//     const certController = require('../controllers/certificateController');
//     const certificate = await certController.autoIssueCertificate(
//       admission.studentId,
//       admission.courseId
//     );
    
//     if (certificate) {
//       admission.certificateId = certificate._id;
//       admission.certificateIssued = true;
//       admission.certificateIssuedAt = new Date();
//       await admission.save();
      
//       // Create notification
//       await Notification.create({
//         userId: req.user._id,
//         title: '📜 Certificate Issued!',
//         message: `Certificate issued to ${admission.firstName} ${admission.lastName}`,
//         type: 'success',
//         link: `/partner/admissions/${admission._id}`,
//       });
//     }
    
//     res.json({
//       success: true,
//       message: 'Certificate generated successfully',
//       data: certificate,
//     });
//   } catch (err) {
//     console.error('Error generating certificate:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // FEEDBACK MANAGEMENT
// // ============================================

// // POST /api/partner/admissions/:id/feedback - Add feedback
// router.post('/admissions/:id/feedback', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { rating, review } = req.body;
//     const admission = await PartnerAdmission.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     });
    
//     if (!admission) {
//       return res.status(404).json({ success: false, message: 'Admission not found' });
//     }
    
//     if (!admission.certificateIssued) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Certificate must be issued before submitting feedback' 
//       });
//     }
    
//     if (admission.feedbackGiven) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Feedback already submitted' 
//       });
//     }
    
//     admission.feedback = {
//       rating: rating || 0,
//       review: review || '',
//       submittedAt: new Date(),
//     };
//     admission.feedbackGiven = true;
//     await admission.save();
    
//     res.json({
//       success: true,
//       message: 'Feedback submitted successfully!',
//       data: admission.feedback,
//     });
//   } catch (err) {
//     console.error('Error submitting feedback:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/partner/admissions/:id/feedback - Get feedback
// router.get('/admissions/:id/feedback', protect, authorize('partner'), async (req, res) => {
//   try {
//     const admission = await PartnerAdmission.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     }).select('feedback feedbackGiven firstName lastName');
    
//     if (!admission) {
//       return res.status(404).json({ success: false, message: 'Admission not found' });
//     }
    
//     res.json({
//       success: true,
//       data: {
//         feedbackGiven: admission.feedbackGiven,
//         feedback: admission.feedback || null,
//         student: `${admission.firstName} ${admission.lastName}`,
//       },
//     });
//   } catch (err) {
//     console.error('Error fetching feedback:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/partner/feedback/all - Get all feedback for partner
// router.get('/feedback/all', protect, authorize('partner'), async (req, res) => {
//   try {
//     const feedbacks = await PartnerAdmission.find({
//       partnerId: req.user._id,
//       feedbackGiven: true,
//     })
//       .select('feedback firstName lastName courseName createdAt')
//       .sort('-feedback.submittedAt');
    
//     // Calculate average rating
//     let totalRating = 0;
//     let count = 0;
//     feedbacks.forEach(f => {
//       if (f.feedback && f.feedback.rating) {
//         totalRating += f.feedback.rating;
//         count++;
//       }
//     });
    
//     const averageRating = count > 0 ? (totalRating / count).toFixed(1) : 0;
    
//     res.json({
//       success: true,
//       data: {
//         feedbacks,
//         stats: {
//           total: feedbacks.length,
//           averageRating,
//           ratings: {
//             5: feedbacks.filter(f => f.feedback?.rating === 5).length,
//             4: feedbacks.filter(f => f.feedback?.rating === 4).length,
//             3: feedbacks.filter(f => f.feedback?.rating === 3).length,
//             2: feedbacks.filter(f => f.feedback?.rating === 2).length,
//             1: feedbacks.filter(f => f.feedback?.rating === 1).length,
//           },
//         },
//       },
//     });
//   } catch (err) {
//     console.error('Error fetching all feedback:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // DASHBOARD STATS
// // ============================================

// // GET /api/partner/dashboard-stats - Partner dashboard stats
// router.get('/dashboard-stats', protect, authorize('partner'), async (req, res) => {
//   try {
//     const partnerId = req.user._id;
    
//     // Get plan info
//     const plan = await PartnerPlan.findOne({ partnerId });
    
//     // Count courses
//     const totalCourses = await Course.countDocuments({ createdBy: partnerId });
//     const publishedCourses = await Course.countDocuments({ 
//       createdBy: partnerId, 
//       status: 'published' 
//     });
//     const draftCourses = await Course.countDocuments({ 
//       createdBy: partnerId, 
//       status: 'draft' 
//     });
    
//     // Count leads
//     const totalLeads = await PartnerLead.countDocuments({ partnerId });
//     const convertedLeads = await PartnerLead.countDocuments({ 
//       partnerId, 
//       status: 'converted' 
//     });
//     const newLeads = await PartnerLead.countDocuments({ 
//       partnerId, 
//       status: 'new' 
//     });
//     const followUpLeads = await PartnerLead.countDocuments({ 
//       partnerId, 
//       status: 'follow_up' 
//     });
    
//     // Count admissions
//     const totalAdmissions = await PartnerAdmission.countDocuments({ partnerId });
//     const activeAdmissions = await PartnerAdmission.countDocuments({ 
//       partnerId, 
//       status: { $in: ['active', 'in_progress'] } 
//     });
//     const completedAdmissions = await PartnerAdmission.countDocuments({ 
//       partnerId, 
//       status: 'completed' 
//     });
    
//     // Count certificates issued
//     const certificatesIssued = await PartnerAdmission.countDocuments({ 
//       partnerId, 
//       certificateIssued: true 
//     });
    
//     // Calculate revenue
//     const revenueResult = await PartnerAdmission.aggregate([
//       { $match: { partnerId: partnerId } },
//       { $group: { _id: null, total: { $sum: '$amount' } } },
//     ]);
//     const totalRevenue = revenueResult[0]?.total || 0;
    
//     // Get recent activities
//     const recentLeads = await PartnerLead.find({ partnerId })
//       .sort('-createdAt')
//       .limit(5)
//       .select('firstName lastName status createdAt');
    
//     const recentAdmissions = await PartnerAdmission.find({ partnerId })
//       .sort('-admissionDate')
//       .limit(5)
//       .select('firstName lastName status progress createdAt');
    
//     // Unread notifications
//     const unreadNotifications = await Notification.countDocuments({ 
//       userId: partnerId, 
//       isRead: false 
//     });
    
//     res.json({
//       success: true,
//       data: {
//         plan: {
//           type: plan?.plan || 'trial',
//           maxCourses: plan?.maxCourses || 1,
//           isActive: plan?.status === 'active',
//           isTrial: plan?.isTrial || false,
//           trialEndDate: plan?.trialEndDate,
//         },
//         courses: {
//           total: totalCourses,
//           published: publishedCourses,
//           draft: draftCourses,
//           remaining: (plan?.maxCourses || 1) - totalCourses,
//         },
//         leads: {
//           total: totalLeads,
//           converted: convertedLeads,
//           new: newLeads,
//           followUp: followUpLeads,
//           conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
//         },
//         admissions: {
//           total: totalAdmissions,
//           active: activeAdmissions,
//           completed: completedAdmissions,
//           completionRate: totalAdmissions > 0 ? Math.round((completedAdmissions / totalAdmissions) * 100) : 0,
//         },
//         certificates: {
//           issued: certificatesIssued,
//         },
//         revenue: totalRevenue,
//         unreadNotifications,
//         recentLeads,
//         recentAdmissions,
//       },
//     });
//   } catch (err) {
//     console.error('Error fetching dashboard stats:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ============================================
// // COURSE MANAGEMENT (Partner specific)
// // ============================================

// // GET /api/partner/courses - Get partner's courses
// router.get('/courses', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { page = 1, limit = 20, status } = req.query;
//     const query = { createdBy: req.user._id };
//     if (status) query.status = status;
    
//     const skip = (page - 1) * limit;
//     const [courses, total] = await Promise.all([
//       Course.find(query)
//         .populate('category', 'name')
//         .populate('instructorId', 'firstName lastName')
//         .sort('-createdAt')
//         .skip(skip)
//         .limit(Number(limit)),
//       Course.countDocuments(query),
//     ]);
    
//     // Get plan info
//     const plan = await PartnerPlan.findOne({ partnerId: req.user._id });
//     const canCreateMore = plan ? courses.length < plan.maxCourses : courses.length < 1;
//     const maxCourses = plan?.maxCourses || 1;
    
//     res.json({
//       success: true,
//       data: courses,
//       pagination: {
//         total,
//         page: Number(page),
//         limit: Number(limit),
//         pages: Math.ceil(total / limit),
//       },
//       canCreateMore,
//       maxCourses,
//       usedCourses: courses.length,
//     });
//   } catch (err) {
//     console.error('Error fetching partner courses:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // POST /api/partner/courses/check-limit - Check if partner can create more courses
// router.get('/courses/check-limit', protect, authorize('partner'), async (req, res) => {
//   try {
//     const plan = await PartnerPlan.findOne({ partnerId: req.user._id });
//     const courseCount = await Course.countDocuments({ createdBy: req.user._id });
    
//     const maxCourses = plan?.maxCourses || 1;
//     const canCreateMore = courseCount < maxCourses;
//     const remaining = maxCourses - courseCount;
    
//     res.json({
//       success: true,
//       data: {
//         canCreateMore,
//         remaining,
//         maxCourses,
//         current: courseCount,
//         plan: plan?.plan || 'trial',
//       },
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });















// // ============================================
// // PAYOUT MANAGEMENT
// // ============================================

// // GET /api/partner/payouts - Get partner's payout data
// router.get('/payouts', protect, authorize('partner'), async (req, res) => {
//   try {
//     const partnerId = req.user._id;
    
//     // Get total revenue from admissions
//     const revenueResult = await PartnerAdmission.aggregate([
//       { $match: { partnerId: partnerId } },
//       { $group: { _id: null, total: { $sum: '$amount' } } },
//     ]);
//     const totalEarned = revenueResult[0]?.total || 0;
    
//     // Get pending payouts (admissions with status 'active' or 'in_progress')
//     const pendingResult = await PartnerAdmission.aggregate([
//       { 
//         $match: { 
//           partnerId: partnerId, 
//           status: { $in: ['active', 'in_progress'] } 
//         } 
//       },
//       { $group: { _id: null, total: { $sum: '$amount' } } },
//     ]);
//     const pending = pendingResult[0]?.total || 0;
    
//     // Get paid this month (admissions completed this month)
//     const startOfMonth = new Date();
//     startOfMonth.setDate(1);
//     startOfMonth.setHours(0, 0, 0, 0);
    
//     const paidThisMonthResult = await PartnerAdmission.aggregate([
//       { 
//         $match: { 
//           partnerId: partnerId, 
//           status: 'completed',
//           completedAt: { $gte: startOfMonth }
//         } 
//       },
//       { $group: { _id: null, total: { $sum: '$amount' } } },
//     ]);
//     const paidThisMonth = paidThisMonthResult[0]?.total || 0;
    
//     // Get partner's bank details from User model
//     const partner = await User.findById(partnerId);
//     const bankDetails = partner?.partnerDetails?.bankDetails || {};
    
//     // Get transaction history
//     const transactions = await PartnerAdmission.find({
//       partnerId: partnerId,
//       status: { $in: ['completed', 'active'] },
//     })
//       .select('amount status admissionDate courseName firstName lastName')
//       .sort('-admissionDate')
//       .limit(20);
    
//     const formattedTransactions = transactions.map(t => ({
//       _id: t._id,
//       amount: t.amount || 0,
//       status: t.status === 'completed' ? 'completed' : 'pending',
//       date: t.admissionDate || t.createdAt,
//       description: `${t.firstName} ${t.lastName} - ${t.courseName || 'Course'}`,
//     }));
    
//     // Calculate next payout date (15th of next month)
//     const nextPayoutDate = new Date();
//     if (nextPayoutDate.getDate() > 15) {
//       nextPayoutDate.setMonth(nextPayoutDate.getMonth() + 1);
//     }
//     nextPayoutDate.setDate(15);
    
//     res.json({
//       success: true,
//       data: {
//         totalEarned: totalEarned,
//         pending: pending,
//         paidThisMonth: paidThisMonth,
//         nextPayoutDate: nextPayoutDate.toISOString(),
//         bankDetails: bankDetails,
//         transactions: formattedTransactions,
//       },
//     });
//   } catch (err) {
//     console.error('Error fetching payouts:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // PUT /api/partner/payouts/bank-details - Update bank details
// router.put('/payouts/bank-details', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { accountName, accountNumber, ifscCode, bankName, branchName } = req.body;
    
//     const partner = await User.findById(req.user._id);
//     if (!partner) {
//       return res.status(404).json({ success: false, message: 'Partner not found' });
//     }
    
//     // Update bank details in partnerDetails
//     if (!partner.partnerDetails) {
//       partner.partnerDetails = {};
//     }
//     partner.partnerDetails.bankDetails = {
//       accountName: accountName || partner.partnerDetails?.bankDetails?.accountName || '',
//       accountNumber: accountNumber || partner.partnerDetails?.bankDetails?.accountNumber || '',
//       ifscCode: ifscCode || partner.partnerDetails?.bankDetails?.ifscCode || '',
//       bankName: bankName || partner.partnerDetails?.bankDetails?.bankName || '',
//       branchName: branchName || partner.partnerDetails?.bankDetails?.branchName || '',
//     };
    
//     await partner.save();
    
//     // Audit log
//     await AuditLog.create({
//       userId: req.user._id,
//       action: 'update_bank_details',
//       module: 'partner',
//       resourceId: partner._id,
//       result: 'success',
//       ip: req.ip,
//     });
    
//     res.json({
//       success: true,
//       message: 'Bank details updated successfully',
//       data: partner.partnerDetails.bankDetails,
//     });
//   } catch (err) {
//     console.error('Error updating bank details:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/partner/payouts/transactions - Get all transactions with pagination
// router.get('/payouts/transactions', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { page = 1, limit = 20 } = req.query;
//     const skip = (page - 1) * limit;
//     const partnerId = req.user._id;
    
//     const [transactions, total] = await Promise.all([
//       PartnerAdmission.find({
//         partnerId: partnerId,
//         status: { $in: ['completed', 'active', 'in_progress'] },
//       })
//         .select('amount status admissionDate courseName firstName lastName')
//         .sort('-admissionDate')
//         .skip(skip)
//         .limit(Number(limit)),
//       PartnerAdmission.countDocuments({
//         partnerId: partnerId,
//         status: { $in: ['completed', 'active', 'in_progress'] },
//       }),
//     ]);
    
//     const formattedTransactions = transactions.map(t => ({
//       _id: t._id,
//       amount: t.amount || 0,
//       status: t.status === 'completed' ? 'completed' : 'pending',
//       date: t.admissionDate || t.createdAt,
//       description: `${t.firstName} ${t.lastName} - ${t.courseName || 'Course'}`,
//     }));
    
//     res.json({
//       success: true,
//       data: formattedTransactions,
//       pagination: {
//         total,
//         page: Number(page),
//         limit: Number(limit),
//         pages: Math.ceil(total / limit),
//       },
//     });
//   } catch (err) {
//     console.error('Error fetching transactions:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });









// // ============================================
// // PARTNER PAYMENT / SUBSCRIPTION ROUTES
// // ============================================

// // POST /api/partner/create-payment-order - Create Razorpay order for partner plan
// router.post('/create-payment-order', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { planType } = req.body; // 'prime', 'upgrade', 'premium'
    
//     const planConfigs = {
//       prime: { 
//         maxCourses: 2, 
//         price: 999, 
//         label: 'Prime',
//         features: {
//           courseManagement: true,
//           studentManagement: true,
//           certificateGeneration: true,
//           emailCampaigns: false,
//           analytics: false,
//           support: true,
//           customBranding: false,
//           apiAccess: false,
//         }
//       },
//       upgrade: { 
//         maxCourses: 4, 
//         price: 1999, 
//         label: 'Upgrade',
//         features: {
//           courseManagement: true,
//           studentManagement: true,
//           certificateGeneration: true,
//           emailCampaigns: true,
//           analytics: false,
//           support: true,
//           customBranding: false,
//           apiAccess: false,
//         }
//       },
//       premium: { 
//         maxCourses: 9999, 
//         price: 4999, 
//         label: 'Premium',
//         features: {
//           courseManagement: true,
//           studentManagement: true,
//           certificateGeneration: true,
//           emailCampaigns: true,
//           analytics: true,
//           support: true,
//           customBranding: true,
//           apiAccess: true,
//         }
//       },
//     };
    
//     const config = planConfigs[planType];
//     if (!config) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Invalid plan type. Choose: prime, upgrade, premium' 
//       });
//     }
    
//     const amount = config.price;
//     const gstAmount = (amount * 18) / 100;
//     const totalAmount = Math.round((amount + gstAmount) * 100); // paise
    
//     const receipt = `PLAN-${Date.now()}`;
    
//     const options = {
//       amount: totalAmount,
//       currency: 'INR',
//       receipt,
//       notes: {
//         planType: planType,
//         userId: req.user._id.toString(),
//         planLabel: config.label,
//         maxCourses: config.maxCourses,
//       },
//     };
    
//     // Initialize Razorpay instance
//     const Razorpay = require('razorpay');
//     const razorpay = new Razorpay({
//       key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_qUmhUFElBiSNIs',
//       key_secret: process.env.RAZORPAY_KEY_SECRET || 'wsBV1ts8yJPld9JktATIdOiS',
//     });
    
//     const order = await razorpay.orders.create(options);
    
//     // Create payment record
//     const Payment = require('../models').Payment;
//     const payment = await Payment.create({
//       userId: req.user._id,
//       courseId: null, // No course for partner plan
//       amount: totalAmount / 100,
//       currency: 'INR',
//       status: 'pending',
//       razorpayOrderId: order.id,
//       invoiceNumber: `INV-PLAN-${Date.now()}`,
//       gstAmount,
//       discountAmount: 0,
//       description: `Partner ${config.label} Plan Subscription`,
//       metadata: {
//         planType: planType,
//         planLabel: config.label,
//         maxCourses: config.maxCourses,
//       },
//     });
    
//     res.json({
//       success: true,
//       data: {
//         orderId: order.id,
//         amount: totalAmount,
//         currency: order.currency,
//         paymentId: payment._id,
//         keyId: process.env.RAZORPAY_KEY_ID,
//         planType: planType,
//         planLabel: config.label,
//       },
//     });
//   } catch (err) {
//     console.error('Error creating partner payment order:', err);
//     res.status(500).json({ 
//       success: false, 
//       message: err.message,
//       stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
//     });
//   }
// });

// // POST /api/partner/verify-payment - Verify partner plan payment
// router.post('/verify-payment', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId, planType } = req.body;
    
//     const crypto = require('crypto');
//     const expectedSignature = crypto
//       .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'placeholder')
//       .update(`${razorpay_order_id}|${razorpay_payment_id}`)
//       .digest('hex');
    
//     if (expectedSignature !== razorpay_signature) {
//       await Payment.findByIdAndUpdate(paymentId, { status: 'failed' });
//       return res.status(400).json({ success: false, message: 'Payment verification failed.' });
//     }
    
//     // Update payment status
//     const Payment = require('../models').Payment;
//     const payment = await Payment.findByIdAndUpdate(paymentId, {
//       status: 'completed',
//       razorpayPaymentId: razorpay_payment_id,
//       razorpaySignature: razorpay_signature,
//       paidAt: new Date(),
//     }, { new: true });
    
//     if (!payment) {
//       return res.status(404).json({ success: false, message: 'Payment record not found.' });
//     }
    
//     // ============================================
//     // UPGRADE PARTNER PLAN
//     // ============================================
//     const planConfigs = {
//       prime: { maxCourses: 2, price: 999, label: 'Prime' },
//       upgrade: { maxCourses: 4, price: 1999, label: 'Upgrade' },
//       premium: { maxCourses: 9999, price: 4999, label: 'Premium' },
//     };
    
//     const config = planConfigs[planType];
//     if (!config) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Invalid plan type' 
//       });
//     }
    
//     // Update or create partner plan
//     const PartnerPlan = require('../models/PartnerPlan');
//     const plan = await PartnerPlan.findOneAndUpdate(
//       { partnerId: req.user._id },
//       {
//         plan: planType,
//         maxCourses: config.maxCourses,
//         price: config.price,
//         startDate: new Date(),
//         endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
//         features: {
//           courseManagement: true,
//           studentManagement: true,
//           certificateGeneration: true,
//           emailCampaigns: planType === 'upgrade' || planType === 'premium',
//           analytics: planType === 'premium',
//           support: true,
//           customBranding: planType === 'premium',
//           apiAccess: planType === 'premium',
//         },
//         status: 'active',
//         isTrial: false,
//         trialEndDate: null,
//         paymentId: payment._id,
//         subscriptionId: razorpay_payment_id,
//       },
//       { upsert: true, new: true }
//     );
    
//     // Create notification
//     const Notification = require('../models').Notification;
//     await Notification.create({
//       userId: req.user._id,
//       title: `🎉 ${config.label} Plan Activated!`,
//       message: `Your ${config.label} plan has been activated. You can now create up to ${config.maxCourses} courses.`,
//       type: 'success',
//       link: '/partner/plan',
//     });
    
//     // Audit log
//     const AuditLog = require('../models').AuditLog;
//     await AuditLog.create({
//       userId: req.user._id,
//       action: 'partner_plan_payment',
//       module: 'partner',
//       resourceId: plan._id,
//       result: 'success',
//       ip: req.ip,
//       details: {
//         planType: planType,
//         amount: payment.amount,
//         paymentId: payment._id,
//       },
//     });
    
//     res.json({
//       success: true,
//       message: `Payment verified. ${config.label} plan activated!`,
//       data: { plan, payment },
//     });
//   } catch (err) {
//     console.error('Error verifying partner payment:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });




// module.exports = router;










// const express = require('express');
// const router = express.Router();
// const { protect, authorize } = require('../middleware/auth');

// const modelMap = {
//   ads: 'Ad', categories: 'Category', roles: 'Role', permissions: 'Permission',
//   audit: 'AuditLog', hr: 'Employee', crm: 'Lead', telecaller: 'Lead',
//   partner: null, liveSessions: 'LiveSession', forum: 'ForumPost', tickets: 'Ticket',
//   coupons: 'Coupon', tenants: 'Tenant', reports: null, settings: 'Settings',
//   dashboard: null, enrollments: 'Enrollment', assessments: 'Assessment'
// };

// const getModel = (name) => {
//   try {
//     if (!name) return null;
//     const models = require('../models');
//     if (models[name]) return models[name];
//     if (name === 'Course') return require('../models/Course');
//     if (name === 'User') return require('../models/User');
//     return null;
//   } catch { return null; }
// };

// router.get('/', protect, async (req, res) => {
//   try {
//     const Model = getModel(modelMap['partner']);
//     if (!Model) return res.json({ success: true, data: [], message: 'Module available' });
//     const { page=1, limit=20, search, status } = req.query;
//     const query = {};
//     if (status) query.status = status;
//     const [data, total] = await Promise.all([
//       Model.find(query).sort('-createdAt').skip((Number(page)-1)*Number(limit)).limit(Number(limit)).lean(),
//       Model.countDocuments(query)
//     ]);
//     res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total/Number(limit)) } });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.get('/:id', protect, async (req, res) => {
//   try {
//     const Model = getModel(modelMap['partner']);
//     if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
//     const item = await Model.findById(req.params.id).lean();
//     if (!item) return res.status(404).json({ success: false, message: 'Not found' });
//     res.json({ success: true, data: item });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.post('/', protect, async (req, res) => {
//   try {
//     const Model = getModel(modelMap['partner']);
//     if (!Model) return res.status(400).json({ success: false, message: 'Not implemented' });
//     const item = await Model.create({ ...req.body, createdBy: req.user._id });
//     res.status(201).json({ success: true, data: item });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.put('/:id', protect, async (req, res) => {
//   try {
//     const Model = getModel(modelMap['partner']);
//     if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
//     const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
//     if (!item) return res.status(404).json({ success: false, message: 'Not found' });
//     res.json({ success: true, data: item });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.delete('/:id', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const Model = getModel(modelMap['partner']);
//     if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
//     await Model.findByIdAndDelete(req.params.id);
//     res.json({ success: true, message: 'Deleted' });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// module.exports = router;






const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Course = require('../models/Course');
// const { uploaders, getFileUrl } = require('../middleware/kyc'); // ← ADD THIS LINE
const { uploaders, getFileUrl } = require('../middleware/upload'); // ← FIXED

const { 
  Enrollment, 
  Certificate, 
  Notification, 
  PartnerPlan, 
  PartnerLead, 
  PartnerAdmission,
  Payment,
  AuditLog
} = require('../models');

// ============================================
// PLAN MANAGEMENT
// ============================================

// GET /api/partner/plan - Get partner's current plan
router.get('/plan', protect, authorize('partner'), async (req, res) => {
  try {
    let plan = await PartnerPlan.findOne({ partnerId: req.user._id });
    
    if (!plan) {
      // Create default trial plan
      plan = await PartnerPlan.create({
        partnerId: req.user._id,
        plan: 'trial',
        maxCourses: 1,
        price: 0,
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        isTrial: true,
        trialEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        features: {
          courseManagement: true,
          studentManagement: true,
          certificateGeneration: true,
          emailCampaigns: false,
          analytics: false,
          support: true,
          customBranding: false,
          apiAccess: false,
        },
        status: 'active',
      });
    }
    
    res.json({
      success: true,
      data: plan,
    });
  } catch (err) {
    console.error('Error fetching plan:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/partner/plan/upgrade - Upgrade partner plan
router.post('/plan/upgrade', protect, authorize('partner'), async (req, res) => {
  try {
    const { planType, paymentId } = req.body;
    
    const planConfigs = {
      prime: { 
        maxCourses: 2, 
        price: 999, 
        label: 'Prime',
        features: {
          courseManagement: true,
          studentManagement: true,
          certificateGeneration: true,
          emailCampaigns: false,
          analytics: false,
          support: true,
          customBranding: false,
          apiAccess: false,
        }
      },
      upgrade: { 
        maxCourses: 4, 
        price: 1999, 
        label: 'Upgrade',
        features: {
          courseManagement: true,
          studentManagement: true,
          certificateGeneration: true,
          emailCampaigns: true,
          analytics: false,
          support: true,
          customBranding: false,
          apiAccess: false,
        }
      },
      premium: { 
        maxCourses: 9999, 
        price: 4999, 
        label: 'Premium',
        features: {
          courseManagement: true,
          studentManagement: true,
          certificateGeneration: true,
          emailCampaigns: true,
          analytics: true,
          support: true,
          customBranding: true,
          apiAccess: true,
        }
      },
    };
    
    const config = planConfigs[planType];
    if (!config) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid plan type. Choose: prime, upgrade, premium' 
      });
    }
    
    // Check if partner already has a plan
    const existingPlan = await PartnerPlan.findOne({ partnerId: req.user._id });
    
    let plan;
    if (existingPlan) {
      // Update existing plan
      plan = await PartnerPlan.findOneAndUpdate(
        { partnerId: req.user._id },
        {
          plan: planType,
          maxCourses: config.maxCourses,
          price: config.price,
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
          features: config.features,
          status: 'active',
          isTrial: false,
          trialEndDate: null,
          paymentId: paymentId || null,
        },
        { new: true }
      );
    } else {
      // Create new plan
      plan = await PartnerPlan.create({
        partnerId: req.user._id,
        plan: planType,
        maxCourses: config.maxCourses,
        price: config.price,
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        features: config.features,
        status: 'active',
        isTrial: false,
        paymentId: paymentId || null,
      });
    }
    
    // Create notification
    await Notification.create({
      userId: req.user._id,
      title: '🚀 Plan Upgraded!',
      message: `Your plan has been upgraded to ${config.label}. You can now create up to ${config.maxCourses} courses.`,
      type: 'success',
      link: '/partner/plan',
    });
    
    // Audit log
    await AuditLog.create({
      userId: req.user._id,
      action: 'upgrade_plan',
      module: 'partner',
      resourceId: plan._id,
      result: 'success',
      ip: req.ip,
    });
    
    res.json({
      success: true,
      message: `Successfully upgraded to ${config.label} plan!`,
      data: plan,
    });
  } catch (err) {
    console.error('Error upgrading plan:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// LEAD MANAGEMENT
// ============================================

// GET /api/partner/leads - Get all leads
// router.get('/leads', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { page = 1, limit = 20, status, temperature, search } = req.query;
//     const query = { partnerId: req.user._id };
    
//     if (status) query.status = status;
//     if (temperature) query.temperature = temperature;
    
//     if (search) {
//       query.$or = [
//         { firstName: { $regex: search, $options: 'i' } },
//         { lastName: { $regex: search, $options: 'i' } },
//         { email: { $regex: search, $options: 'i' } },
//         { phone: { $regex: search, $options: 'i' } },
//       ];
//     }
    
//     const skip = (page - 1) * limit;
//     const [leads, total] = await Promise.all([
//       PartnerLead.find(query)
//         .populate('interestedCourse', 'title thumbnail price')
//         .populate('studentId', 'firstName lastName email avatar')
//         .populate('communicationHistory.createdBy', 'firstName lastName')
//         .populate('notes.createdBy', 'firstName lastName')
//         .sort('-createdAt')
//         .skip(skip)
//         .limit(Number(limit)),
//       PartnerLead.countDocuments(query),
//     ]);
    
//     // Get stats
//     const stats = {
//       total: await PartnerLead.countDocuments({ partnerId: req.user._id }),
//       new: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'new' }),
//       contacted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'contacted' }),
//       followUp: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'follow_up' }),
//       interested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'interested' }),
//       converted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'converted' }),
//       notInterested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'not_interested' }),
//       lost: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'lost' }),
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







// GET /api/partner/leads - Get all leads
router.get('/leads', protect, authorize('partner'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status, temperature, search } = req.query;
    const query = { partnerId: req.user._id };
    
    if (status) query.status = status;
    if (temperature) query.temperature = temperature;
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    
    const skip = (page - 1) * limit;
    const [leads, total] = await Promise.all([
      PartnerLead.find(query)
        .select('-password') // Exclude password from response
        .populate('interestedCourse', 'title thumbnail price')
        .populate('studentId', 'firstName lastName email avatar')
        .populate('communicationHistory.createdBy', 'firstName lastName')
        .populate('notes.createdBy', 'firstName lastName')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit)),
      PartnerLead.countDocuments(query),
    ]);
    
    // Get stats
    const stats = {
      total: await PartnerLead.countDocuments({ partnerId: req.user._id }),
      new: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'new' }),
      contacted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'contacted' }),
      followUp: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'follow_up' }),
      interested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'interested' }),
      converted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'converted' }),
      notInterested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'not_interested' }),
      lost: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'lost' }),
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

// GET /api/partner/leads/stats - Get lead stats only
router.get('/leads/stats', protect, authorize('partner'), async (req, res) => {
  try {
    const stats = {
      total: await PartnerLead.countDocuments({ partnerId: req.user._id }),
      new: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'new' }),
      contacted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'contacted' }),
      followUp: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'follow_up' }),
      interested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'interested' }),
      converted: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'converted' }),
      notInterested: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'not_interested' }),
      lost: await PartnerLead.countDocuments({ partnerId: req.user._id, status: 'lost' }),
    };
    
    res.json({
      success: true,
      data: stats,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/partner/leads - Create new lead
// router.post('/leads', protect, authorize('partner'), async (req, res) => {
//   try {
//     const leadData = {
//       ...req.body,
//       partnerId: req.user._id,
//     };
    
//     const lead = await PartnerLead.create(leadData);
    
//     // Create notification
//     await Notification.create({
//       userId: req.user._id,
//       title: '📝 New Lead Added',
//       message: `New lead: ${lead.firstName} ${lead.lastName}`,
//       type: 'info',
//       link: `/partner/leads/${lead._id}`,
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





// ============================================
// LEAD MANAGEMENT
// ============================================

// POST /api/partner/leads - Create new lead
// ============================================
// LEAD MANAGEMENT
// ============================================

// POST /api/partner/leads - Create new lead
// POST /api/partner/leads - Create new lead
// router.post('/leads', protect, authorize('partner'), async (req, res) => {
//   try {
//     const { password, ...leadData } = req.body;
    
//     // Validate password
//     if (!password || password.length < 6) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Password must be at least 6 characters long' 
//       });
//     }
    
//     // Store password temporarily (will be used when converting)
//     const lead = await PartnerLead.create({
//       ...leadData,
//       partnerId: req.user._id,
//       password: password, // Store temporarily for conversion
//     });
    
//     // Create notification
//     await Notification.create({
//       userId: req.user._id,
//       title: '📝 New Lead Added',
//       message: `New lead: ${lead.firstName} ${lead.lastName}`,
//       type: 'info',
//       link: `/partner/leads/${lead._id}`,
//     });
    
//     // Return lead without password
//     const leadResponse = lead.toObject();
//     delete leadResponse.password;
    
//     res.status(201).json({
//       success: true,
//       message: 'Lead created successfully',
//       data: leadResponse,
//     });
//   } catch (err) {
//     console.error('Error creating lead:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

router.post('/leads', protect, authorize('partner'), async (req, res) => {
  try {
    const { password, ...leadData } = req.body;

    console.log('INCOMING BODY:', req.body); // is password even arriving?

    if (!password || password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password must be at least 6 characters long' 
      });
    }
    
    const lead = await PartnerLead.create({
      ...leadData,
      partnerId: req.user._id,
      password: password,
    });

    console.log('SAVED LEAD:', lead); // does the saved doc have password?

    const leadResponse = lead.toObject();
    delete leadResponse.password;
    
    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: leadResponse,
    });
  } catch (err) {
    console.error('Error creating lead:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/partner/leads/:id - Update lead
// PUT /api/partner/leads/:id - Update lead
// PUT /api/partner/leads/:id - Update lead
// PUT /api/partner/leads/:id - Update lead
router.put('/leads/:id', protect, authorize('partner'), async (req, res) => {
  try {
    // ============================================
    // IMPORTANT: Use .select('+password') to retrieve the password
    // ============================================
    const lead = await PartnerLead.findOne({
      _id: req.params.id,
      partnerId: req.user._id,
    }).select('+password'); // This ensures we get the password field
    
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    
    const updates = req.body;
    const bcrypt = require('bcryptjs');
    
    // If status is being updated to 'converted' and not already converted
    if (updates.status === 'converted' && lead.status !== 'converted') {
      
      // Check if student already exists with this email
      let student = await User.findOne({ email: lead.email });
      
      if (!student) {
        const plainPassword = lead.password || 'Default@123';

        // Do NOT hash here — User schema's pre('save') hook already hashes
        // password automatically. Hashing it here too double-hashes it,
        // which breaks login.
        student = await User.create({
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email,
          phone: lead.phone,
          password: plainPassword,
          role: 'student',
          status: 'active',
          isVerified: true,
          isEmailVerified: true,
          hasPurchasedCourse: true,
          panel: 'student',
        });
      }
      
      // Create admission
      const admission = await PartnerAdmission.create({
        partnerId: req.user._id,
        studentId: student._id,
        leadId: lead._id,
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone,
        courseId: lead.interestedCourse,
        courseName: lead.interestedCourse ? (await Course.findById(lead.interestedCourse)).title : null,
        status: 'active',
        admissionDate: new Date(),
      });
      
      lead.studentId = student._id;
      lead.admissionId = admission._id;
      lead.convertedAt = new Date();
      
      // Clear the temporary password after conversion
      lead.password = undefined;
      
      // Create notification for partner
      await Notification.create({
        userId: req.user._id,
        title: '🎉 Lead Converted!',
        message: `${lead.firstName} ${lead.lastName} has been converted successfully. Password has been set.`,
        type: 'success',
        link: `/partner/admissions/${admission._id}`,
      });
      
      // Create notification for student (welcome)
      await Notification.create({
        userId: student._id,
        title: '🎉 Welcome to SMaRT Simulator!',
        message: `You have been enrolled in ${admission.courseName || 'a course'}. Login with your email and the password provided.`,
        type: 'success',
        link: `/student/my-courses`,
      });
    }
    
    // Update lead fields (excluding password)
    const { password, ...safeUpdates } = updates;
    Object.keys(safeUpdates).forEach(key => {
      if (key !== '_id' && key !== 'partnerId' && key !== 'password') {
        lead[key] = safeUpdates[key];
      }
    });
    
    lead.lastContactedAt = new Date();
    await lead.save();
    
    // Return lead without password
    const leadResponse = lead.toObject();
    delete leadResponse.password;
    
    res.json({
      success: true,
      message: 'Lead updated successfully',
      data: leadResponse,
    });
  } catch (err) {
    console.error('Error updating lead:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/partner/leads/:id - Get single lead
router.get('/leads/:id', protect, authorize('partner'), async (req, res) => {
  try {
    const lead = await PartnerLead.findOne({
      _id: req.params.id,
      partnerId: req.user._id,
    })
      .populate('interestedCourse', 'title thumbnail price description')
      .populate('studentId', 'firstName lastName email phone avatar')
      .populate('communicationHistory.createdBy', 'firstName lastName')
      .populate('notes.createdBy', 'firstName lastName')
      .populate('admissionId', 'firstName lastName status progress');
    
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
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

// PUT /api/partner/leads/:id - Update lead
// router.put('/leads/:id', protect, authorize('partner'), async (req, res) => {
//   try {
//     const lead = await PartnerLead.findOne({
//       _id: req.params.id,
//       partnerId: req.user._id,
//     });
    
//     if (!lead) {
//       return res.status(404).json({ success: false, message: 'Lead not found' });
//     }
    
//     const updates = req.body;
    
//     // If status is being updated to 'converted', handle conversion
//     if (updates.status === 'converted' && lead.status !== 'converted') {
//       // Check if student already exists
//       let student = await User.findOne({ email: lead.email });
      
//       if (!student) {
//         // Create student user
//         student = await User.create({
//           firstName: lead.firstName,
//           lastName: lead.lastName,
//           email: lead.email,
//           phone: lead.phone,
//           password: Math.random().toString(36).slice(-8),
//           role: 'student',
//           status: 'active',
//           isVerified: true,
//           isEmailVerified: true,
//           hasPurchasedCourse: true,
//         });
//       }
      
//       // Create admission
//       const admission = await PartnerAdmission.create({
//         partnerId: req.user._id,
//         studentId: student._id,
//         leadId: lead._id,
//         firstName: lead.firstName,
//         lastName: lead.lastName,
//         email: lead.email,
//         phone: lead.phone,
//         courseId: lead.interestedCourse,
//         courseName: lead.interestedCourse ? (await Course.findById(lead.interestedCourse)).title : null,
//         status: 'active',
//         admissionDate: new Date(),
//       });
      
//       lead.studentId = student._id;
//       lead.admissionId = admission._id;
//       lead.convertedAt = new Date();
      
//       // Create notification for partner
//       await Notification.create({
//         userId: req.user._id,
//         title: '🎉 Lead Converted!',
//         message: `${lead.firstName} ${lead.lastName} has been converted successfully.`,
//         type: 'success',
//         link: `/partner/admissions/${admission._id}`,
//       });
//     }
    
//     // Update lead fields
//     Object.keys(updates).forEach(key => {
//       if (key !== '_id' && key !== 'partnerId') {
//         lead[key] = updates[key];
//       }
//     });
    
//     lead.lastContactedAt = new Date();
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

// POST /api/partner/leads/:id/communication - Add communication
router.post('/leads/:id/communication', protect, authorize('partner'), async (req, res) => {
  try {
    const { type, subject, message, status } = req.body;
    
    const lead = await PartnerLead.findOne({
      _id: req.params.id,
      partnerId: req.user._id,
    });
    
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    
    lead.communicationHistory.push({
      type: type || 'call',
      subject: subject || 'Communication',
      message: message || '',
      sentAt: new Date(),
      status: status || 'sent',
      createdBy: req.user._id,
    });
    
    lead.lastContactedAt = new Date();
    lead.callCount = (lead.callCount || 0) + 1;
    
    // If follow-up is needed
    if (req.body.followUpDate) {
      lead.followUpDate = new Date(req.body.followUpDate);
    }
    
    if (req.body.followUpNotes) {
      lead.followUpNotes = req.body.followUpNotes;
    }
    
    await lead.save();
    
    res.json({
      success: true,
      message: 'Communication added successfully',
      data: lead,
    });
  } catch (err) {
    console.error('Error adding communication:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/partner/leads/:id/notes - Add note
router.post('/leads/:id/notes', protect, authorize('partner'), async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ success: false, message: 'Note content is required' });
    }
    
    const lead = await PartnerLead.findOne({
      _id: req.params.id,
      partnerId: req.user._id,
    });
    
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    
    lead.notes.push({
      content,
      createdBy: req.user._id,
      createdAt: new Date(),
    });
    
    await lead.save();
    
    res.json({
      success: true,
      message: 'Note added successfully',
      data: lead.notes,
    });
  } catch (err) {
    console.error('Error adding note:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// ADMISSION MANAGEMENT
// ============================================

// GET /api/partner/admissions - Get all admissions
router.get('/admissions', protect, authorize('partner'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = { partnerId: req.user._id };
    
    if (status) query.status = status;
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    
    const skip = (page - 1) * limit;
    const [admissions, total] = await Promise.all([
      PartnerAdmission.find(query)
        .populate('studentId', 'firstName lastName email phone avatar')
        .populate('courseId', 'title thumbnail description')
        .populate('certificateId', 'certificateId pdfUrl qrCode verificationUrl')
        .populate('paymentId', 'amount invoiceNumber status')
        .sort('-admissionDate')
        .skip(skip)
        .limit(Number(limit)),
      PartnerAdmission.countDocuments(query),
    ]);
    
    // Get stats
    const stats = {
      total: await PartnerAdmission.countDocuments({ partnerId: req.user._id }),
      active: await PartnerAdmission.countDocuments({ partnerId: req.user._id, status: 'active' }),
      inProgress: await PartnerAdmission.countDocuments({ partnerId: req.user._id, status: 'in_progress' }),
      completed: await PartnerAdmission.countDocuments({ partnerId: req.user._id, status: 'completed' }),
      dropped: await PartnerAdmission.countDocuments({ partnerId: req.user._id, status: 'dropped' }),
      certificatesIssued: await PartnerAdmission.countDocuments({ 
        partnerId: req.user._id, 
        certificateIssued: true 
      }),
    };
    
    res.json({
      success: true,
      data: admissions,
      stats,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Error fetching admissions:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/partner/admissions/:id - Get single admission
router.get('/admissions/:id', protect, authorize('partner'), async (req, res) => {
  try {
    const admission = await PartnerAdmission.findOne({
      _id: req.params.id,
      partnerId: req.user._id,
    })
      .populate('studentId', 'firstName lastName email phone avatar')
      .populate('courseId', 'title thumbnail description sections')
      .populate('certificateId', 'certificateId pdfUrl qrCode verificationUrl')
      .populate('paymentId', 'amount invoiceNumber status paidAt')
      .populate('notes.createdBy', 'firstName lastName')
      .populate('leadId', 'firstName lastName email phone');
    
    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }
    
    res.json({
      success: true,
      data: admission,
    });
  } catch (err) {
    console.error('Error fetching admission:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/partner/admissions/:id - Update admission
router.put('/admissions/:id', protect, authorize('partner'), async (req, res) => {
  try {
    const admission = await PartnerAdmission.findOne({
      _id: req.params.id,
      partnerId: req.user._id,
    });
    
    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }
    
    const updates = req.body;
    
    // If status is being updated to 'completed'
    if (updates.status === 'completed' && admission.status !== 'completed') {
      admission.completedAt = new Date();
      
      // Auto-generate certificate if enabled
      if (updates.generateCertificate !== false) {
        try {
          const certController = require('../controllers/certificateController');
          const certificate = await certController.autoIssueCertificate(
            admission.studentId,
            admission.courseId
          );
          
          if (certificate) {
            admission.certificateId = certificate._id;
            admission.certificateIssued = true;
            admission.certificateIssuedAt = new Date();
            
            await Notification.create({
              userId: req.user._id,
              title: '📜 Certificate Issued!',
              message: `Certificate issued to ${admission.firstName} ${admission.lastName}`,
              type: 'success',
              link: `/partner/admissions/${admission._id}`,
            });
          }
        } catch (err) {
          console.error('Error generating certificate:', err);
        }
      }
    }
    
    Object.keys(updates).forEach(key => {
      if (key !== '_id' && key !== 'partnerId' && key !== 'generateCertificate') {
        admission[key] = updates[key];
      }
    });
    
    await admission.save();
    
    res.json({
      success: true,
      message: 'Admission updated successfully',
      data: admission,
    });
  } catch (err) {
    console.error('Error updating admission:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// CERTIFICATE MANAGEMENT
// ============================================

// POST /api/partner/admissions/:id/generate-certificate
router.post('/admissions/:id/generate-certificate', protect, authorize('partner'), async (req, res) => {
  try {
    const admission = await PartnerAdmission.findOne({
      _id: req.params.id,
      partnerId: req.user._id,
    });
    
    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }
    
    if (admission.status !== 'completed') {
      return res.status(400).json({ 
        success: false, 
        message: 'Student has not completed the course yet' 
      });
    }
    
    if (admission.certificateIssued) {
      return res.status(400).json({ 
        success: false, 
        message: 'Certificate already issued' 
      });
    }
    
    // Generate certificate
    const certController = require('../controllers/certificateController');
    const certificate = await certController.autoIssueCertificate(
      admission.studentId,
      admission.courseId
    );
    
    if (certificate) {
      admission.certificateId = certificate._id;
      admission.certificateIssued = true;
      admission.certificateIssuedAt = new Date();
      await admission.save();
      
      // Create notification
      await Notification.create({
        userId: req.user._id,
        title: '📜 Certificate Issued!',
        message: `Certificate issued to ${admission.firstName} ${admission.lastName}`,
        type: 'success',
        link: `/partner/admissions/${admission._id}`,
      });
    }
    
    res.json({
      success: true,
      message: 'Certificate generated successfully',
      data: certificate,
    });
  } catch (err) {
    console.error('Error generating certificate:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// FEEDBACK MANAGEMENT
// ============================================

// POST /api/partner/admissions/:id/feedback - Add feedback
router.post('/admissions/:id/feedback', protect, authorize('partner'), async (req, res) => {
  try {
    const { rating, review } = req.body;
    const admission = await PartnerAdmission.findOne({
      _id: req.params.id,
      partnerId: req.user._id,
    });
    
    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }
    
    if (!admission.certificateIssued) {
      return res.status(400).json({ 
        success: false, 
        message: 'Certificate must be issued before submitting feedback' 
      });
    }
    
    if (admission.feedbackGiven) {
      return res.status(400).json({ 
        success: false, 
        message: 'Feedback already submitted' 
      });
    }
    
    admission.feedback = {
      rating: rating || 0,
      review: review || '',
      submittedAt: new Date(),
    };
    admission.feedbackGiven = true;
    await admission.save();
    
    res.json({
      success: true,
      message: 'Feedback submitted successfully!',
      data: admission.feedback,
    });
  } catch (err) {
    console.error('Error submitting feedback:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/partner/admissions/:id/feedback - Get feedback
router.get('/admissions/:id/feedback', protect, authorize('partner'), async (req, res) => {
  try {
    const admission = await PartnerAdmission.findOne({
      _id: req.params.id,
      partnerId: req.user._id,
    }).select('feedback feedbackGiven firstName lastName');
    
    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }
    
    res.json({
      success: true,
      data: {
        feedbackGiven: admission.feedbackGiven,
        feedback: admission.feedback || null,
        student: `${admission.firstName} ${admission.lastName}`,
      },
    });
  } catch (err) {
    console.error('Error fetching feedback:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/partner/feedback/all - Get all feedback for partner
router.get('/feedback/all', protect, authorize('partner'), async (req, res) => {
  try {
    const feedbacks = await PartnerAdmission.find({
      partnerId: req.user._id,
      feedbackGiven: true,
    })
      .select('feedback firstName lastName courseName createdAt')
      .sort('-feedback.submittedAt');
    
    // Calculate average rating
    let totalRating = 0;
    let count = 0;
    feedbacks.forEach(f => {
      if (f.feedback && f.feedback.rating) {
        totalRating += f.feedback.rating;
        count++;
      }
    });
    
    const averageRating = count > 0 ? (totalRating / count).toFixed(1) : 0;
    
    res.json({
      success: true,
      data: {
        feedbacks,
        stats: {
          total: feedbacks.length,
          averageRating,
          ratings: {
            5: feedbacks.filter(f => f.feedback?.rating === 5).length,
            4: feedbacks.filter(f => f.feedback?.rating === 4).length,
            3: feedbacks.filter(f => f.feedback?.rating === 3).length,
            2: feedbacks.filter(f => f.feedback?.rating === 2).length,
            1: feedbacks.filter(f => f.feedback?.rating === 1).length,
          },
        },
      },
    });
  } catch (err) {
    console.error('Error fetching all feedback:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// DASHBOARD STATS
// ============================================

// GET /api/partner/dashboard-stats - Partner dashboard stats
router.get('/dashboard-stats', protect, authorize('partner'), async (req, res) => {
  try {
    const partnerId = req.user._id;
    
    // Get plan info
    const plan = await PartnerPlan.findOne({ partnerId });
    
    // Count courses
    const totalCourses = await Course.countDocuments({ createdBy: partnerId });
    const publishedCourses = await Course.countDocuments({ 
      createdBy: partnerId, 
      status: 'published' 
    });
    const draftCourses = await Course.countDocuments({ 
      createdBy: partnerId, 
      status: 'draft' 
    });
    
    // Count leads
    const totalLeads = await PartnerLead.countDocuments({ partnerId });
    const convertedLeads = await PartnerLead.countDocuments({ 
      partnerId, 
      status: 'converted' 
    });
    const newLeads = await PartnerLead.countDocuments({ 
      partnerId, 
      status: 'new' 
    });
    const followUpLeads = await PartnerLead.countDocuments({ 
      partnerId, 
      status: 'follow_up' 
    });
    
    // Count admissions
    const totalAdmissions = await PartnerAdmission.countDocuments({ partnerId });
    const activeAdmissions = await PartnerAdmission.countDocuments({ 
      partnerId, 
      status: { $in: ['active', 'in_progress'] } 
    });
    const completedAdmissions = await PartnerAdmission.countDocuments({ 
      partnerId, 
      status: 'completed' 
    });
    
    // Count certificates issued
    const certificatesIssued = await PartnerAdmission.countDocuments({ 
      partnerId, 
      certificateIssued: true 
    });
    
    // Calculate revenue
    const revenueResult = await PartnerAdmission.aggregate([
      { $match: { partnerId: partnerId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;
    
    // Get recent activities
    const recentLeads = await PartnerLead.find({ partnerId })
      .sort('-createdAt')
      .limit(5)
      .select('firstName lastName status createdAt');
    
    const recentAdmissions = await PartnerAdmission.find({ partnerId })
      .sort('-admissionDate')
      .limit(5)
      .select('firstName lastName status progress createdAt');
    
    // Unread notifications
    const unreadNotifications = await Notification.countDocuments({ 
      userId: partnerId, 
      isRead: false 
    });
    
    res.json({
      success: true,
      data: {
        plan: {
          type: plan?.plan || 'trial',
          maxCourses: plan?.maxCourses || 1,
          isActive: plan?.status === 'active',
          isTrial: plan?.isTrial || false,
          trialEndDate: plan?.trialEndDate,
        },
        courses: {
          total: totalCourses,
          published: publishedCourses,
          draft: draftCourses,
          remaining: (plan?.maxCourses || 1) - totalCourses,
        },
        leads: {
          total: totalLeads,
          converted: convertedLeads,
          new: newLeads,
          followUp: followUpLeads,
          conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
        },
        admissions: {
          total: totalAdmissions,
          active: activeAdmissions,
          completed: completedAdmissions,
          completionRate: totalAdmissions > 0 ? Math.round((completedAdmissions / totalAdmissions) * 100) : 0,
        },
        certificates: {
          issued: certificatesIssued,
        },
        revenue: totalRevenue,
        unreadNotifications,
        recentLeads,
        recentAdmissions,
      },
    });
  } catch (err) {
    console.error('Error fetching dashboard stats:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// COURSE MANAGEMENT (Partner specific)
// ============================================

// GET /api/partner/courses - Get partner's courses
router.get('/courses', protect, authorize('partner'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = { createdBy: req.user._id };
    if (status) query.status = status;
    
    const skip = (page - 1) * limit;
    const [courses, total] = await Promise.all([
      Course.find(query)
        .populate('category', 'name')
        .populate('instructorId', 'firstName lastName')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit)),
      Course.countDocuments(query),
    ]);
    
    // Get plan info
    const plan = await PartnerPlan.findOne({ partnerId: req.user._id });
    const canCreateMore = plan ? courses.length < plan.maxCourses : courses.length < 1;
    const maxCourses = plan?.maxCourses || 1;
    
    res.json({
      success: true,
      data: courses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
      canCreateMore,
      maxCourses,
      usedCourses: courses.length,
    });
  } catch (err) {
    console.error('Error fetching partner courses:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/partner/courses/check-limit - Check if partner can create more courses
router.get('/courses/check-limit', protect, authorize('partner'), async (req, res) => {
  try {
    const plan = await PartnerPlan.findOne({ partnerId: req.user._id });
    const courseCount = await Course.countDocuments({ createdBy: req.user._id });
    
    const maxCourses = plan?.maxCourses || 1;
    const canCreateMore = courseCount < maxCourses;
    const remaining = maxCourses - courseCount;
    
    res.json({
      success: true,
      data: {
        canCreateMore,
        remaining,
        maxCourses,
        current: courseCount,
        plan: plan?.plan || 'trial',
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});















// ============================================
// PAYOUT MANAGEMENT
// ============================================

// GET /api/partner/payouts - Get partner's payout data
router.get('/payouts', protect, authorize('partner'), async (req, res) => {
  try {
    const partnerId = req.user._id;
    
    // Get total revenue from admissions
    const revenueResult = await PartnerAdmission.aggregate([
      { $match: { partnerId: partnerId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalEarned = revenueResult[0]?.total || 0;
    
    // Get pending payouts (admissions with status 'active' or 'in_progress')
    const pendingResult = await PartnerAdmission.aggregate([
      { 
        $match: { 
          partnerId: partnerId, 
          status: { $in: ['active', 'in_progress'] } 
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const pending = pendingResult[0]?.total || 0;
    
    // Get paid this month (admissions completed this month)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const paidThisMonthResult = await PartnerAdmission.aggregate([
      { 
        $match: { 
          partnerId: partnerId, 
          status: 'completed',
          completedAt: { $gte: startOfMonth }
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const paidThisMonth = paidThisMonthResult[0]?.total || 0;
    
    // Get partner's bank details from User model
    const partner = await User.findById(partnerId);
    const bankDetails = partner?.partnerDetails?.bankDetails || {};
    
    // Get transaction history
    const transactions = await PartnerAdmission.find({
      partnerId: partnerId,
      status: { $in: ['completed', 'active'] },
    })
      .select('amount status admissionDate courseName firstName lastName')
      .sort('-admissionDate')
      .limit(20);
    
    const formattedTransactions = transactions.map(t => ({
      _id: t._id,
      amount: t.amount || 0,
      status: t.status === 'completed' ? 'completed' : 'pending',
      date: t.admissionDate || t.createdAt,
      description: `${t.firstName} ${t.lastName} - ${t.courseName || 'Course'}`,
    }));
    
    // Calculate next payout date (15th of next month)
    const nextPayoutDate = new Date();
    if (nextPayoutDate.getDate() > 15) {
      nextPayoutDate.setMonth(nextPayoutDate.getMonth() + 1);
    }
    nextPayoutDate.setDate(15);
    
    res.json({
      success: true,
      data: {
        totalEarned: totalEarned,
        pending: pending,
        paidThisMonth: paidThisMonth,
        nextPayoutDate: nextPayoutDate.toISOString(),
        bankDetails: bankDetails,
        transactions: formattedTransactions,
      },
    });
  } catch (err) {
    console.error('Error fetching payouts:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/partner/payouts/bank-details - Update bank details
router.put('/payouts/bank-details', protect, authorize('partner'), async (req, res) => {
  try {
    const { accountName, accountNumber, ifscCode, bankName, branchName } = req.body;
    
    const partner = await User.findById(req.user._id);
    if (!partner) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }
    
    // Update bank details in partnerDetails
    if (!partner.partnerDetails) {
      partner.partnerDetails = {};
    }
    partner.partnerDetails.bankDetails = {
      accountName: accountName || partner.partnerDetails?.bankDetails?.accountName || '',
      accountNumber: accountNumber || partner.partnerDetails?.bankDetails?.accountNumber || '',
      ifscCode: ifscCode || partner.partnerDetails?.bankDetails?.ifscCode || '',
      bankName: bankName || partner.partnerDetails?.bankDetails?.bankName || '',
      branchName: branchName || partner.partnerDetails?.bankDetails?.branchName || '',
    };
    
    await partner.save();
    
    // Audit log
    await AuditLog.create({
      userId: req.user._id,
      action: 'update_bank_details',
      module: 'partner',
      resourceId: partner._id,
      result: 'success',
      ip: req.ip,
    });
    
    res.json({
      success: true,
      message: 'Bank details updated successfully',
      data: partner.partnerDetails.bankDetails,
    });
  } catch (err) {
    console.error('Error updating bank details:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/partner/payouts/transactions - Get all transactions with pagination
router.get('/payouts/transactions', protect, authorize('partner'), async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    const partnerId = req.user._id;
    
    const [transactions, total] = await Promise.all([
      PartnerAdmission.find({
        partnerId: partnerId,
        status: { $in: ['completed', 'active', 'in_progress'] },
      })
        .select('amount status admissionDate courseName firstName lastName')
        .sort('-admissionDate')
        .skip(skip)
        .limit(Number(limit)),
      PartnerAdmission.countDocuments({
        partnerId: partnerId,
        status: { $in: ['completed', 'active', 'in_progress'] },
      }),
    ]);
    
    const formattedTransactions = transactions.map(t => ({
      _id: t._id,
      amount: t.amount || 0,
      status: t.status === 'completed' ? 'completed' : 'pending',
      date: t.admissionDate || t.createdAt,
      description: `${t.firstName} ${t.lastName} - ${t.courseName || 'Course'}`,
    }));
    
    res.json({
      success: true,
      data: formattedTransactions,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Error fetching transactions:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});









// ============================================
// PARTNER PAYMENT / SUBSCRIPTION ROUTES
// ============================================

// POST /api/partner/create-payment-order - Create Razorpay order for partner plan
router.post('/create-payment-order', protect, authorize('partner'), async (req, res) => {
  try {
    const { planType } = req.body; // 'prime', 'upgrade', 'premium'
    
    const planConfigs = {
      prime: { 
        maxCourses: 2, 
        price: 999, 
        label: 'Prime',
        features: {
          courseManagement: true,
          studentManagement: true,
          certificateGeneration: true,
          emailCampaigns: false,
          analytics: false,
          support: true,
          customBranding: false,
          apiAccess: false,
        }
      },
      upgrade: { 
        maxCourses: 4, 
        price: 1999, 
        label: 'Upgrade',
        features: {
          courseManagement: true,
          studentManagement: true,
          certificateGeneration: true,
          emailCampaigns: true,
          analytics: false,
          support: true,
          customBranding: false,
          apiAccess: false,
        }
      },
      premium: { 
        maxCourses: 9999, 
        price: 4999, 
        label: 'Premium',
        features: {
          courseManagement: true,
          studentManagement: true,
          certificateGeneration: true,
          emailCampaigns: true,
          analytics: true,
          support: true,
          customBranding: true,
          apiAccess: true,
        }
      },
    };
    
    const config = planConfigs[planType];
    if (!config) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid plan type. Choose: prime, upgrade, premium' 
      });
    }
    
    const amount = config.price;
    const gstAmount = (amount * 18) / 100;
    const totalAmount = Math.round((amount + gstAmount) * 100); // paise
    
    const receipt = `PLAN-${Date.now()}`;
    
    const options = {
      amount: totalAmount,
      currency: 'INR',
      receipt,
      notes: {
        planType: planType,
        userId: req.user._id.toString(),
        planLabel: config.label,
        maxCourses: config.maxCourses,
      },
    };
    
    // Initialize Razorpay instance
    const Razorpay = require('razorpay');
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_qUmhUFElBiSNIs',
      key_secret: process.env.RAZORPAY_KEY_SECRET || 'wsBV1ts8yJPld9JktATIdOiS',
    });
    
    const order = await razorpay.orders.create(options);
    
    // Create payment record
    const Payment = require('../models').Payment;
    const payment = await Payment.create({
      userId: req.user._id,
      courseId: null, // No course for partner plan
      amount: totalAmount / 100,
      currency: 'INR',
      status: 'pending',
      razorpayOrderId: order.id,
      invoiceNumber: `INV-PLAN-${Date.now()}`,
      gstAmount,
      discountAmount: 0,
      description: `Partner ${config.label} Plan Subscription`,
      metadata: {
        planType: planType,
        planLabel: config.label,
        maxCourses: config.maxCourses,
      },
    });
    
    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: totalAmount,
        currency: order.currency,
        paymentId: payment._id,
        keyId: process.env.RAZORPAY_KEY_ID,
        planType: planType,
        planLabel: config.label,
      },
    });
  } catch (err) {
    console.error('Error creating partner payment order:', err);
    res.status(500).json({ 
      success: false, 
      message: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  }
});

// POST /api/partner/verify-payment - Verify partner plan payment
router.post('/verify-payment', protect, authorize('partner'), async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId, planType } = req.body;
    
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'placeholder')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');
    
    if (expectedSignature !== razorpay_signature) {
      await Payment.findByIdAndUpdate(paymentId, { status: 'failed' });
      return res.status(400).json({ success: false, message: 'Payment verification failed.' });
    }
    
    // Update payment status
    const Payment = require('../models').Payment;
    const payment = await Payment.findByIdAndUpdate(paymentId, {
      status: 'completed',
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paidAt: new Date(),
    }, { new: true });
    
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }
    
    // ============================================
    // UPGRADE PARTNER PLAN
    // ============================================
    const planConfigs = {
      prime: { maxCourses: 2, price: 999, label: 'Prime' },
      upgrade: { maxCourses: 4, price: 1999, label: 'Upgrade' },
      premium: { maxCourses: 9999, price: 4999, label: 'Premium' },
    };
    
    const config = planConfigs[planType];
    if (!config) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid plan type' 
      });
    }
    
    // Update or create partner plan
    const PartnerPlan = require('../models/PartnerPlan');
    const plan = await PartnerPlan.findOneAndUpdate(
      { partnerId: req.user._id },
      {
        plan: planType,
        maxCourses: config.maxCourses,
        price: config.price,
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        features: {
          courseManagement: true,
          studentManagement: true,
          certificateGeneration: true,
          emailCampaigns: planType === 'upgrade' || planType === 'premium',
          analytics: planType === 'premium',
          support: true,
          customBranding: planType === 'premium',
          apiAccess: planType === 'premium',
        },
        status: 'active',
        isTrial: false,
        trialEndDate: null,
        paymentId: payment._id,
        subscriptionId: razorpay_payment_id,
      },
      { upsert: true, new: true }
    );
    
    // Create notification
    const Notification = require('../models').Notification;
    await Notification.create({
      userId: req.user._id,
      title: `🎉 ${config.label} Plan Activated!`,
      message: `Your ${config.label} plan has been activated. You can now create up to ${config.maxCourses} courses.`,
      type: 'success',
      link: '/partner/plan',
    });
    
    // Audit log
    const AuditLog = require('../models').AuditLog;
    await AuditLog.create({
      userId: req.user._id,
      action: 'partner_plan_payment',
      module: 'partner',
      resourceId: plan._id,
      result: 'success',
      ip: req.ip,
      details: {
        planType: planType,
        amount: payment.amount,
        paymentId: payment._id,
      },
    });
    
    res.json({
      success: true,
      message: `Payment verified. ${config.label} plan activated!`,
      data: { plan, payment },
    });
  } catch (err) {
    console.error('Error verifying partner payment:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});


// ============================================
// ADMIN - PARTNER MANAGEMENT STATS
// ============================================

// ============================================
// ADMIN - PARTNER MANAGEMENT ROUTES
// ============================================

// GET /api/partner/admin-stats - Get partner stats for admin
router.get('/admin-stats', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const [total, active, pending, approved, rejected, suspended] = await Promise.all([
      User.countDocuments({ role: 'partner' }),
      User.countDocuments({ role: 'partner', status: 'active' }),
      User.countDocuments({ role: 'partner', 'partnerDetails.kycVerified': false, status: { $ne: 'suspended' } }),
      User.countDocuments({ role: 'partner', 'partnerDetails.kycVerified': true, status: 'active' }),
      User.countDocuments({ role: 'partner', 'partnerDetails.status': 'rejected' }),
      User.countDocuments({ role: 'partner', status: 'suspended' }),
    ]);

    // Get total leads across all partners
    const totalLeads = await PartnerLead.countDocuments();
    
    // Get total revenue across all partners
    const revenueResult = await PartnerAdmission.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    // Get total courses created by partners
    const totalCourses = await Course.countDocuments({ 
      createdBy: { $in: await User.find({ role: 'partner' }).distinct('_id') }
    });

    res.json({
      success: true,
      data: {
        total,
        active,
        pending,
        approved,
        rejected,
        suspended,
        totalLeads: totalLeads || 0,
        totalRevenue: totalRevenue || 0,
        totalCourses: totalCourses || 0,
      },
    });
  } catch (err) {
    console.error('Error fetching partner stats:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/partner/admin-stats/:partnerId - Get single partner stats
router.get('/admin-stats/:partnerId', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const partnerId = req.params.partnerId;
    
    const partner = await User.findById(partnerId);
    if (!partner || partner.role !== 'partner') {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    const [
      totalLeads,
      convertedLeads,
      totalAdmissions,
      totalCourses,
      publishedCourses,
      certificatesIssued,
      activeStudents,
      completedStudents,
      revenueResult,
    ] = await Promise.all([
      PartnerLead.countDocuments({ partnerId }),
      PartnerLead.countDocuments({ partnerId, status: 'converted' }),
      PartnerAdmission.countDocuments({ partnerId }),
      Course.countDocuments({ createdBy: partnerId }),
      Course.countDocuments({ createdBy: partnerId, status: 'published' }),
      PartnerAdmission.countDocuments({ partnerId, certificateIssued: true }),
      PartnerAdmission.countDocuments({ partnerId, status: 'active' }),
      PartnerAdmission.countDocuments({ partnerId, status: 'completed' }),
      PartnerAdmission.aggregate([
        { $match: { partnerId: partnerId } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalLeads,
        convertedLeads,
        totalAdmissions,
        totalCourses,
        publishedCourses,
        certificatesIssued,
        activeStudents,
        completedStudents,
        totalRevenue: revenueResult[0]?.total || 0,
        conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
      },
    });
  } catch (err) {
    console.error('Error fetching partner stats:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/partner/admin-kyc/:partnerId - Update partner KYC status
router.patch('/admin-kyc/:partnerId', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { kycStatus } = req.body;
    const partnerId = req.params.partnerId;

    const partner = await User.findById(partnerId);
    if (!partner || partner.role !== 'partner') {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    // Update KYC status
    if (kycStatus === 'verified') {
      partner.partnerDetails.kycVerified = true;
      partner.partnerDetails.status = 'approved';
      partner.kycStatus = 'verified';
      partner.kycVerifiedAt = new Date();
      partner.kycVerifiedBy = req.user._id;
      
      // Mark all documents as verified
      if (partner.kycDocuments && partner.kycDocuments.length > 0) {
        partner.kycDocuments.forEach(doc => {
          doc.verified = true;
          doc.verifiedAt = new Date();
          doc.verifiedBy = req.user._id;
        });
      }

      // Create notification for partner
      await Notification.create({
        userId: partnerId,
        title: '✅ KYC Verified!',
        message: `Your KYC has been verified successfully. You can now access all partner features.`,
        type: 'success',
        link: '/partner/kyc',
      });
    } else if (kycStatus === 'rejected') {
      partner.partnerDetails.kycVerified = false;
      partner.partnerDetails.status = 'rejected';
      partner.kycStatus = 'rejected';
      partner.kycRejectedAt = new Date();
      partner.kycVerifiedBy = req.user._id;
      partner.kycRejectionReason = req.body.reason || 'KYC verification failed. Please upload valid documents.';

      // Create notification for partner
      await Notification.create({
        userId: partnerId,
        title: '❌ KYC Rejected',
        message: `Your KYC has been rejected. Reason: ${partner.kycRejectionReason}. Please upload corrected documents.`,
        type: 'error',
        link: '/partner/kyc',
      });
    }

    await partner.save();

    // Audit log
    await AuditLog.create({
      userId: req.user._id,
      action: `kyc_${kycStatus}`,
      module: 'admin',
      resourceId: partnerId,
      result: 'success',
      ip: req.ip,
    });

    res.json({
      success: true,
      message: `KYC status updated to ${kycStatus}`,
      data: {
        kycStatus: partner.kycStatus,
        kycVerified: partner.partnerDetails?.kycVerified || false,
      },
    });
  } catch (err) {
    console.error('Error updating KYC:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/partner/admin-kyc/:partnerId - Get partner KYC details for admin
// GET /api/partner/admin-kyc/:partnerId - Get partner KYC details for admin
router.get('/admin-kyc/:partnerId', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const partner = await User.findById(req.params.partnerId)
      .select('firstName lastName email phone partnerDetails kycStatus kycDocuments kycSubmittedAt kycVerifiedAt kycRejectedAt kycRejectionReason kycVerifiedBy'); // ← REMOVE kycRejectedBy
    
    if (!partner || partner.role !== 'partner') {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    // Get verifier details - use kycVerifiedBy
    let verifier = null;
    if (partner.kycVerifiedBy) {
      verifier = await User.findById(partner.kycVerifiedBy).select('firstName lastName email');
    }

    res.json({
      success: true,
      data: {
        partner: {
          firstName: partner.firstName,
          lastName: partner.lastName,
          email: partner.email,
          phone: partner.phone,
          partnerDetails: partner.partnerDetails,
        },
        kycStatus: partner.kycStatus || 'not_submitted',
        documents: partner.kycDocuments || [],
        submittedAt: partner.kycSubmittedAt,
        verifiedAt: partner.kycVerifiedAt,
        rejectedAt: partner.kycRejectedAt,
        rejectionReason: partner.kycRejectionReason,
        verifiedBy: verifier,
      },
    });
  } catch (err) {
    console.error('Error fetching KYC details:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});
// GET /api/partner/admin-stats/:id - Get single partner stats
router.get('/admin-stats/:id', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const partner = await User.findById(req.params.id);
    if (!partner || partner.role !== 'partner') {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    const [leads, admissions, courses] = await Promise.all([
      PartnerLead.find({ partnerId: partner._id }),
      PartnerAdmission.find({ partnerId: partner._id }),
      Course.find({ createdBy: partner._id }),
    ]);

    const totalLeads = leads.length;
    const convertedLeads = leads.filter(l => l.status === 'converted').length;
    const totalAdmissions = admissions.length;
    const activeStudents = admissions.filter(a => a.status === 'active' || a.status === 'in_progress').length;
    const completedStudents = admissions.filter(a => a.status === 'completed').length;
    const totalRevenue = admissions.reduce((sum, a) => sum + (a.amount || 0), 0);
    const certificatesIssued = admissions.filter(a => a.certificateIssued).length;

    res.json({
      success: true,
      data: {
        totalLeads,
        convertedLeads,
        conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
        totalAdmissions,
        activeStudents,
        completedStudents,
        totalCourses: courses.length,
        publishedCourses: courses.filter(c => c.status === 'published').length,
        totalRevenue,
        certificatesIssued,
      },
    });
  } catch (err) {
    console.error('Error fetching partner stats:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/partner/admin-kyc/:id - Update partner KYC status
// PATCH /api/partner/admin-kyc/:id - Update partner KYC status
router.patch('/admin-kyc/:id', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
  try {
    const { kycStatus } = req.body;
    const partner = await User.findById(req.params.id);
    if (!partner || partner.role !== 'partner') {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    // Update KYC status
    partner.kycStatus = kycStatus;
    
    // ============================================
    // CLEAR REJECTION FIELDS WHEN VERIFIED
    // ============================================
    if (kycStatus === 'verified') {
      // Clear rejection reason and any other rejection-related fields
      partner.kycRejectionReason = undefined;
      partner.kycRejectedAt = undefined;
      partner.kycRejectedBy = undefined;
      partner.kycVerifiedAt = new Date();
      partner.kycVerifiedBy = req.user._id;
      
      // Update partnerDetails KYC status
      if (partner.partnerDetails) {
        partner.partnerDetails.kycVerified = true;
        partner.partnerDetails.status = 'approved';
      }
    } else if (kycStatus === 'rejected') {
      partner.kycRejectedAt = new Date();
      partner.kycRejectedBy = req.user._id;
      partner.kycRejectionReason = req.body.reason || 'KYC verification failed. Please upload valid documents.';
      
      if (partner.partnerDetails) {
        partner.partnerDetails.kycVerified = false;
        partner.partnerDetails.status = 'rejected';
      }
    } else if (kycStatus === 'submitted') {
      // Reset rejection fields when resubmitted
      partner.kycRejectionReason = undefined;
      partner.kycRejectedAt = undefined;
      partner.kycRejectedBy = undefined;
    }

    await partner.save();

    // Create notification for partner
    const Notification = require('../models').Notification;
    
    if (kycStatus === 'verified') {
      await Notification.create({
        userId: partner._id,
        title: '✅ KYC Verified!',
        message: 'Your KYC verification has been approved. You now have full access to all partner features.',
        type: 'success',
        link: '/partner/kyc',
      });
    } else if (kycStatus === 'rejected') {
      await Notification.create({
        userId: partner._id,
        title: '❌ KYC Rejected',
        message: `Your KYC verification was rejected. Reason: ${req.body.reason || 'Please upload valid documents.'}`,
        type: 'error',
        link: '/partner/kyc',
      });
    }

    // Audit log
    const AuditLog = require('../models').AuditLog;
    await AuditLog.create({
      userId: req.user._id,
      action: `partner_kyc_${kycStatus}`,
      module: 'partner',
      resourceId: partner._id,
      result: 'success',
      ip: req.ip,
    });

    res.json({
      success: true,
      message: `KYC status updated to ${kycStatus}`,
      data: {
        kycStatus: partner.kycStatus,
        kycVerifiedAt: partner.kycVerifiedAt,
        kycVerifiedBy: partner.kycVerifiedBy,
        kycRejectionReason: partner.kycRejectionReason,
        partnerDetails: partner.partnerDetails,
      },
    });
  } catch (err) {
    console.error('Error updating KYC:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});







// ============================================
// PARTNER KYC ROUTES
// ============================================

// GET /api/partner/kyc - Get partner KYC data
router.get('/kyc', protect, authorize('partner'), async (req, res) => {
  try {
    const partner = await User.findById(req.user._id);
    if (!partner) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    res.json({
      success: true,
      data: {
        firstName: partner.firstName,
        lastName: partner.lastName,
        email: partner.email,
        phone: partner.phone,
        kycStatus: partner.kycStatus || 'pending',
        kycDocuments: partner.kycDocuments || [],
        partnerDetails: partner.partnerDetails || {},
      },
    });
  } catch (err) {
    console.error('Error fetching KYC data:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/partner/kyc/upload - Upload KYC document
// ============================================
// KYC MANAGEMENT
// ============================================

// POST /api/partner/kyc/upload - Upload KYC document
// POST /api/partner/kyc/upload - Upload KYC document
// POST /api/partner/kyc/upload - Upload KYC documents (multiple)
// POST /api/partner/kyc/upload - Upload KYC documents (multiple files)
router.post('/kyc/upload', protect, authorize('partner'), async (req, res) => {
  try {
    const { uploaders } = require('../middleware/upload');
    
    // Use array upload for multiple files (max 10 files)
    uploaders.kyc.array('documents', 10)(req, res, async (err) => {
      // Handle multer errors
      if (err) {
        console.error('Multer error:', err);
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ 
            success: false, 
            message: 'File size too large. Maximum 10MB per file.' 
          });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({ 
            success: false, 
            message: 'Unexpected file field. Please use "documents" as the field name.' 
          });
        }
        return res.status(400).json({ 
          success: false, 
          message: err.message || 'File upload failed' 
        });
      }

      const { documentTypes, comments } = req.body;
      
      // Check if files were uploaded
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'No files uploaded' 
        });
      }

      // Parse document types from JSON string
      let docTypes = [];
      try {
        docTypes = documentTypes ? JSON.parse(documentTypes) : [];
      } catch (e) {
        docTypes = [];
      }

      // Log upload details
      console.log(`Uploading ${req.files.length} KYC documents for user: ${req.user._id}`);

      // Get partner
      const partner = await User.findById(req.user._id);
      if (!partner) {
        return res.status(404).json({ 
          success: false, 
          message: 'Partner not found' 
        });
      }

      const getFileUrl = require('../middleware/upload').getFileUrl;

      // Initialize kycDocuments array if it doesn't exist
      if (!partner.kycDocuments) {
        partner.kycDocuments = [];
      }

      // Process each file
      const uploadedDocs = [];
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const fileUrl = getFileUrl(req, file);
        const docType = docTypes[i] || 'other';

        // Check if document type already exists - replace if it does
        const existingIndex = partner.kycDocuments.findIndex(
          (doc) => doc.type === docType
        );

        const docData = {
          type: docType,
          url: fileUrl,
          fileName: file.originalname,
          fileSize: file.size,
          mimeType: file.mimetype,
          uploadedAt: new Date(),
          comments: comments || '',
          verified: false,
          verifiedAt: null,
          verifiedBy: null,
        };

        if (existingIndex !== -1) {
          // Replace existing document
          partner.kycDocuments[existingIndex] = docData;
          uploadedDocs.push(docData);
        } else {
          // Add new document
          partner.kycDocuments.push(docData);
          uploadedDocs.push(docData);
        }
      }

      // ============================================
      // CLEAR REJECTION FIELDS ON NEW UPLOAD
      // ============================================
      if (partner.kycStatus === 'rejected' || partner.kycStatus === 'pending' || !partner.kycStatus) {
        partner.kycStatus = 'submitted';
        partner.kycRejectionReason = undefined;
        partner.kycRejectedAt = undefined;
        partner.kycRejectedBy = undefined;
        partner.kycSubmittedAt = new Date();
      }

      // Update KYC status if it was not submitted yet
      if (!partner.kycStatus || partner.kycStatus === 'pending') {
        partner.kycStatus = 'submitted';
        partner.kycSubmittedAt = new Date();
      }

      await partner.save();

      // ============================================
      // AUDIT LOG
      // ============================================
      const AuditLog = require('../models').AuditLog;
      await AuditLog.create({
        userId: req.user._id,
        action: 'kyc_upload',
        module: 'partner',
        resourceId: partner._id,
        result: 'success',
        ip: req.ip,
        details: {
          fileCount: req.files.length,
          fileNames: req.files.map((f) => f.originalname),
          fileSizes: req.files.map((f) => f.size),
        },
      });

      // ============================================
      // NOTIFICATION FOR ADMIN (optional)
      // ============================================
      try {
        const Notification = require('../models').Notification;
        const admin = await User.findOne({ role: 'super_admin' });
        if (admin && admin._id) {
          await Notification.create({
            userId: admin._id,
            title: '📄 New KYC Documents Uploaded',
            message: `${partner.firstName} ${partner.lastName} uploaded ${req.files.length} KYC document(s).`,
            type: 'info',
            link: '/admin/partners',
          });
        }
      } catch (notifErr) {
        console.error('Notification error (non-critical):', notifErr.message);
      }

      // ============================================
      // NOTIFICATION FOR PARTNER
      // ============================================
      try {
        const Notification = require('../models').Notification;
        await Notification.create({
          userId: partner._id,
          title: '📤 KYC Documents Submitted',
          message: `Your KYC documents have been submitted successfully. Our team will review them shortly.`,
          type: 'info',
          link: '/partner/kyc',
        });
      } catch (notifErr) {
        console.error('Notification error (non-critical):', notifErr.message);
      }

      res.json({
        success: true,
        message: `${req.files.length} document(s) uploaded successfully`,
        data: {
          documents: partner.kycDocuments,
          kycStatus: partner.kycStatus,
          submittedAt: partner.kycSubmittedAt,
        },
      });
    });
  } catch (err) {
    console.error('Error in KYC upload:', err);
    res.status(500).json({ 
      success: false, 
      message: err.message || 'Internal server error' 
    });
  }
});
// GET /api/partner/kyc/status - Get KYC status
// GET /api/partner/kyc/status - Get partner KYC status
// GET /api/partner/kyc/status - Get partner KYC status
// GET /api/partner/kyc/status - Get KYC status
router.get('/kyc/status', protect, authorize('partner'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('kycStatus kycDocuments kycSubmittedAt kycVerifiedAt kycRejectedAt kycRejectionReason kycVerifiedBy'); // ← REMOVE kycRejectedBy
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Get verifier details
    let verifier = null;
    if (user.kycVerifiedBy) {
      verifier = await User.findById(user.kycVerifiedBy).select('firstName lastName email');
    }
    
    res.json({
      success: true,
      data: {
        kycStatus: user.kycStatus,
        documents: user.kycDocuments || [],
        submittedAt: user.kycSubmittedAt,
        verifiedAt: user.kycVerifiedAt,
        rejectedAt: user.kycRejectedAt,
        rejectionReason: user.kycRejectionReason,
        verifiedBy: verifier,
      },
    });
  } catch (err) {
    console.error('Error fetching KYC status:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/partner/kyc/documents - Get KYC documents
router.get('/kyc/documents', protect, authorize('partner'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('kycDocuments kycStatus');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({
      success: true,
      data: {
        documents: user.kycDocuments || [],
        kycStatus: user.kycStatus,
      },
    });
  } catch (err) {
    console.error('Error fetching KYC documents:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/partner/kyc/document/:docId - Delete a KYC document
router.delete('/kyc/document/:docId', protect, authorize('partner'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Find and remove the document
    const docIndex = user.kycDocuments.findIndex(doc => doc._id.toString() === req.params.docId);
    if (docIndex === -1) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }
    
    user.kycDocuments.splice(docIndex, 1);
    
    // If no documents left, reset status
    if (user.kycDocuments.length === 0) {
      user.kycStatus = 'not_submitted';
    }
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Document deleted successfully',
      data: user.kycDocuments,
    });
  } catch (err) {
    console.error('Error deleting document:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/partner/kyc/document/:type - Delete KYC document
router.delete('/kyc/document/:type', protect, authorize('partner'), async (req, res) => {
  try {
    const { type } = req.params;
    const partner = await User.findById(req.user._id);
    if (!partner) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    partner.kycDocuments = partner.kycDocuments.filter(
      (doc) => doc.type !== type
    );

    // If no documents left, reset status to pending
    if (partner.kycDocuments.length === 0) {
      partner.kycStatus = 'pending';
    }

    await partner.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'kyc_delete_document',
      module: 'partner',
      resourceId: partner._id,
      result: 'success',
      ip: req.ip,
    });

    res.json({
      success: true,
      message: 'Document deleted successfully',
      data: partner.kycDocuments,
    });
  } catch (err) {
    console.error('Error deleting KYC document:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/partner/kyc/bank-details - Update bank details
router.put('/kyc/bank-details', protect, authorize('partner'), async (req, res) => {
  try {
    const { accountName, accountNumber, ifscCode, bankName, branchName } = req.body;
    const partner = await User.findById(req.user._id);
    if (!partner) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    if (!partner.partnerDetails) {
      partner.partnerDetails = {};
    }
    if (!partner.partnerDetails.bankDetails) {
      partner.partnerDetails.bankDetails = {};
    }

    partner.partnerDetails.bankDetails = {
      accountName: accountName || '',
      accountNumber: accountNumber || '',
      ifscCode: ifscCode || '',
      bankName: bankName || '',
      branchName: branchName || '',
    };

    await partner.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'kyc_update_bank_details',
      module: 'partner',
      resourceId: partner._id,
      result: 'success',
      ip: req.ip,
    });

    res.json({
      success: true,
      message: 'Bank details updated successfully',
      data: partner.partnerDetails.bankDetails,
    });
  } catch (err) {
    console.error('Error updating bank details:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/partner/kyc/submit - Submit KYC for review
// POST /api/partner/kyc/submit - Submit KYC for review
router.post('/kyc/submit', protect, authorize('partner'), async (req, res) => {
  try {
    const partner = await User.findById(req.user._id);
    if (!partner) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    if (!partner.kycDocuments || partner.kycDocuments.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one document before submitting',
      });
    }

    partner.kycStatus = 'submitted';
    await partner.save();

    // ============================================
    // FIX: Only create notification if admin exists
    // ============================================
    try {
      const Notification = require('../models').Notification;
      const admin = await User.findOne({ role: 'super_admin' });
      if (admin && admin._id) {
        await Notification.create({
          userId: admin._id,
          title: '📄 New KYC Submission',
          message: `${partner.firstName} ${partner.lastName} has submitted KYC documents for review.`,
          type: 'info',
          link: '/admin/partners',
        });
      }
    } catch (notifErr) {
      console.error('Notification error (non-critical):', notifErr.message);
    }

    await AuditLog.create({
      userId: req.user._id,
      action: 'kyc_submit',
      module: 'partner',
      resourceId: partner._id,
      result: 'success',
      ip: req.ip,
    });

    res.json({
      success: true,
      message: 'KYC submitted for review successfully',
      data: { kycStatus: partner.kycStatus },
    });
  } catch (err) {
    console.error('Error submitting KYC:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;