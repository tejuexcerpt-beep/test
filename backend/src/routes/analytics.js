const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Course = require('../models/Course');
const PartnerAdmission = require('../models/PartnerAdmission');
const PartnerLead = require('../models/PartnerLead');
const { Enrollment, Payment, AuditLog, Progress,Lead } = require('../models');

router.get('/dashboard', protect, authorize('super_admin', 'sub_admin', 'hr'), async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const [totalUsers, newUsersMonth, totalCourses, publishedCourses, totalEnrollments, completedEnrollments, totalRevenue, monthlyRevenue] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', createdAt: { $gte: thirtyDaysAgo } }),
      Course.countDocuments(),
      Course.countDocuments({ status: 'published' }),
      Enrollment.countDocuments({ status: 'active' }),
      Enrollment.countDocuments({ status: 'completed' }),
      Payment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Payment.aggregate([{ $match: { status: 'completed', paidAt: { $gte: thirtyDaysAgo } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);

    // Daily active users (last 7 days)
    const dau = await User.aggregate([
      { $match: { lastActiveAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$lastActiveAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Revenue by month (last 6 months)
    const revenueByMonth = await Payment.aggregate([
      { $match: { status: 'completed', paidAt: { $gte: new Date(now - 180 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$paidAt' } }, revenue: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Top courses by enrollment
    const topCourses = await Course.find({ status: 'published' }).sort('-enrollmentCount').limit(5).select('title enrollmentCount rating revenue thumbnail');

    // Enrollment by category
    const enrollmentByCategory = await Enrollment.aggregate([
      { $lookup: { from: 'courses', localField: 'courseId', foreignField: '_id', as: 'course' } },
      { $unwind: '$course' },
      { $lookup: { from: 'categories', localField: 'course.category', foreignField: '_id', as: 'category' } },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      { $group: { _id: '$category.name', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 }
    ]);

    // User roles distribution
    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          newUsersMonth,
          totalCourses,
          publishedCourses,
          totalEnrollments,
          completedEnrollments,
          totalRevenue: totalRevenue[0]?.total || 0,
          monthlyRevenue: monthlyRevenue[0]?.total || 0,
          completionRate: totalEnrollments > 0 ? Math.round((completedEnrollments / totalEnrollments) * 100) : 0,
        },
        dau,
        revenueByMonth,
        topCourses,
        enrollmentByCategory,
        usersByRole,
      }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/course/:courseId', protect, async (req, res) => {
  try {
    const { courseId } = req.params;
    const [enrollmentCount, completedCount, avgProgress, revenue] = await Promise.all([
      Enrollment.countDocuments({ courseId }),
      Enrollment.countDocuments({ courseId, status: 'completed' }),
      Enrollment.aggregate([{ $match: { courseId: require('mongoose').Types.ObjectId(courseId) } }, { $group: { _id: null, avg: { $avg: '$progress' } } }]),
      Payment.aggregate([{ $match: { courseId: require('mongoose').Types.ObjectId(courseId), status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }])
    ]);
    res.json({ success: true, data: { enrollmentCount, completedCount, avgProgress: avgProgress[0]?.avg || 0, revenue: revenue[0]?.total || 0 } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/system-health', protect, authorize('super_admin'), async (req, res) => {
  try {
    const os = require('os');
    res.json({
      success: true,
      data: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpus: os.cpus(),
        freeMemory: os.freemem(),
        totalMemory: os.totalmem(),
        platform: os.platform(),
        nodeVersion: process.version,
        loadAverage: os.loadavg(),
      }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});




router.get('/partner', protect, authorize('partner'), async (req, res) => {
  try {
    const partnerId = req.user._id;
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    // Get partner's courses
    const courses = await Course.find({ createdBy: partnerId });
    const courseIds = courses.map(c => c._id);

    // Get partner's students (from admissions)
    const admissions = await PartnerAdmission.find({ partnerId });
    const studentIds = admissions.map(a => a.studentId);

    // Get leads
    const totalLeads = await PartnerLead.countDocuments({ partnerId });
    const convertedLeads = await PartnerLead.countDocuments({ partnerId, status: 'converted' });
    const newLeads = await PartnerLead.countDocuments({ partnerId, status: 'new', createdAt: { $gte: thirtyDaysAgo } });

    // Get admissions stats
    const totalAdmissions = admissions.length;
    const activeAdmissions = admissions.filter(a => a.status === 'active' || a.status === 'in_progress').length;
    const completedAdmissions = admissions.filter(a => a.status === 'completed').length;

    // Get revenue
    const revenueResult = await PartnerAdmission.aggregate([
      { $match: { partnerId: partnerId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    const monthlyRevenueResult = await PartnerAdmission.aggregate([
      { 
        $match: { 
          partnerId: partnerId, 
          admissionDate: { $gte: thirtyDaysAgo } 
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const monthlyRevenue = monthlyRevenueResult[0]?.total || 0;

    // Get enrollment stats (from course enrollments)
    const totalEnrollments = await Enrollment.countDocuments({ courseId: { $in: courseIds } });
    const completedEnrollments = await Enrollment.countDocuments({ 
      courseId: { $in: courseIds }, 
      status: 'completed' 
    });

    // Get course performance
    const coursePerformance = await Promise.all(courses.map(async (course) => {
      const enrollments = await Enrollment.countDocuments({ courseId: course._id });
      const completed = await Enrollment.countDocuments({ courseId: course._id, status: 'completed' });
      const revenue = await Payment.aggregate([
        { $match: { courseId: course._id, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);
      return {
        _id: course._id,
        title: course.title,
        enrollments,
        completed,
        revenue: revenue[0]?.total || 0,
        status: course.status,
      };
    }));

    // Certificate stats
    const certificatesIssued = await PartnerAdmission.countDocuments({
      partnerId,
      certificateIssued: true,
    });

    // Daily active students (last 7 days)
    const studentProgress = await Progress.aggregate([
      { $match: { userId: { $in: studentIds }, completedAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalLeads,
          convertedLeads,
          conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
          newLeads,
          totalAdmissions,
          activeAdmissions,
          completedAdmissions,
          totalRevenue,
          monthlyRevenue,
          totalEnrollments,
          completedEnrollments,
          completionRate: totalAdmissions > 0 ? Math.round((completedAdmissions / totalAdmissions) * 100) : 0,
          certificatesIssued,
        },
        coursePerformance,
        dailyActivity: studentProgress,
        recentActivity: {
          recentLeads: await PartnerLead.find({ partnerId })
            .sort('-createdAt')
            .limit(5)
            .select('firstName lastName status createdAt'),
          recentAdmissions: await PartnerAdmission.find({ partnerId })
            .sort('-admissionDate')
            .limit(5)
            .select('firstName lastName status progress admissionDate'),
        },
      }
    });
  } catch (err) { 
    console.error('Error fetching partner analytics:', err);
    res.status(500).json({ success: false, message: err.message }); 
  }
});

router.get('/course/:courseId', protect, async (req, res) => {
  try {
    const { courseId } = req.params;
    
    // Check if partner owns this course
    const course = await Course.findOne({ 
      _id: courseId, 
      createdBy: req.user._id 
    });
    
    if (!course && req.user.role !== 'super_admin' && req.user.role !== 'sub_admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'You do not have permission to view this course analytics' 
      });
    }
    
    const [enrollmentCount, completedCount, avgProgress, revenue] = await Promise.all([
      Enrollment.countDocuments({ courseId }),
      Enrollment.countDocuments({ courseId, status: 'completed' }),
      Enrollment.aggregate([{ $match: { courseId: require('mongoose').Types.ObjectId(courseId) } }, { $group: { _id: null, avg: { $avg: '$progress' } } }]),
      Payment.aggregate([{ $match: { courseId: require('mongoose').Types.ObjectId(courseId), status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }])
    ]);
    
    res.json({ 
      success: true, 
      data: { 
        enrollmentCount, 
        completedCount, 
        avgProgress: avgProgress[0]?.avg || 0, 
        revenue: revenue[0]?.total || 0 
      } 
    });
  } catch (err) { 
    res.status(500).json({ success: false, message: err.message }); 
  }
});











// ============================================
// CRM ANALYTICS
// ============================================
router.get('/crm', protect, authorize('crm'), async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    
    // Get lead stats
    const totalLeads = await Lead.countDocuments();
    const convertedLeads = await Lead.countDocuments({ status: 'converted' });
    const newLeads = await Lead.countDocuments({ status: 'new' });
    const followUpLeads = await Lead.countDocuments({ status: 'follow_up' });
    const interestedLeads = await Lead.countDocuments({ status: 'interested' });
    const lostLeads = await Lead.countDocuments({ status: 'lost' });
    
    // Pipeline data
    const pipeline = await Lead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Revenue from converted leads
    const revenueResult = await Lead.aggregate([
      { $match: { status: 'converted' } },
      { $lookup: { from: 'enrollments', localField: 'enrollmentId', foreignField: '_id', as: 'enrollment' } },
      { $unwind: { path: '$enrollment', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'payments', localField: 'enrollment.paymentId', foreignField: '_id', as: 'payment' } },
      { $unwind: { path: '$payment', preserveNullAndEmptyArrays: true } },
      { $group: { _id: null, total: { $sum: '$payment.amount' } } }
    ]);
    
    // Leads by source
    const leadsBySource = await Lead.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 }
    ]);
    
    // Leads by temperature
    const leadsByTemperature = await Lead.aggregate([
      { $group: { _id: '$temperature', count: { $sum: 1 } } }
    ]);
    
    // Recent activity
    const recentLeads = await Lead.find()
      .sort('-createdAt')
      .limit(10)
      .select('name phone status temperature createdAt');
    
    res.json({
      success: true,
      data: {
        overview: {
          totalLeads,
          convertedLeads,
          newLeads,
          followUpLeads,
          interestedLeads,
          lostLeads,
          conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
          revenue: revenueResult[0]?.total || 0,
        },
        pipeline,
        leadsBySource,
        leadsByTemperature,
        recentLeads,
        monthlyData: [],
      }
    });
  } catch (err) {
    console.error('Error fetching CRM analytics:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});





module.exports = router;
