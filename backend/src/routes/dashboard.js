const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Course = require('../models/Course');
const { Enrollment, Payment, Lead, Ticket, LiveSession, Certificate } = require('../models');

// Student dashboard
router.get('/student', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const [enrollments, certificates, upcomingSessions, recentNotifs] = await Promise.all([
      Enrollment.find({ userId }).populate('courseId', 'title thumbnail progress instructorId').sort('-lastAccessedAt').limit(10),
      Certificate.countDocuments({ userId }),
      LiveSession.find({ status: 'scheduled', scheduledAt: { $gte: new Date() } }).sort('scheduledAt').limit(5),
      require('../models').Notification.find({ userId }).sort('-createdAt').limit(5),
    ]);
    const completedCount = enrollments.filter(function(e) { return e.status === 'completed'; }).length;
    const activeCount = enrollments.filter(function(e) { return e.status === 'active'; }).length;
    res.json({
      success: true,
      data: {
        enrollments: enrollments,
        certificates: certificates,
        upcomingSessions: upcomingSessions,
        recentNotifs: recentNotifs,
        stats: {
          totalEnrolled: enrollments.length,
          completed: completedCount,
          active: activeCount,
          xpPoints: req.user.xpPoints,
          coins: req.user.coins,
          streak: req.user.streak
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/dashboard/telecaller - Telecaller dashboard
router.get('/telecaller', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get assigned students
    const assignedStudents = await User.find({
      role: 'student',
      'telecallerAssignment.assignedTo': userId,
    });

    var totalLeads = assignedStudents.length;

    // Today's calls (from call history)
    var todayCalls = 0;
    for (var i = 0; i < assignedStudents.length; i++) {
      var s = assignedStudents[i];
      var history = s.telecallerAssignment?.callHistory || [];
      for (var j = 0; j < history.length; j++) {
        var h = history[j];
        if (h.calledAt && new Date(h.calledAt) >= today) {
          todayCalls = todayCalls + 1;
        }
      }
    }

    // Count converted students
    var converted = 0;
    for (var k = 0; k < assignedStudents.length; k++) {
      var student = assignedStudents[k];
      if (student.telecallerAssignment?.callStatus === 'converted') {
        converted = converted + 1;
      }
    }

    // Today's follow-ups
    var followUps = [];
    for (var m = 0; m < assignedStudents.length; m++) {
      var s2 = assignedStudents[m];
      var followUpDate = s2.telecallerAssignment?.followUpDate;
      if (followUpDate && new Date(followUpDate).toDateString() === today.toDateString()) {
        followUps.push({
          _id: s2._id,
          name: s2.firstName + ' ' + s2.lastName,
          phone: s2.phone || '—',
          temperature: s2.telecallerAssignment?.temperature || 'cold',
          status: s2.telecallerAssignment?.callStatus || 'not_contacted',
        });
      }
    }

    res.json({
      success: true,
      data: {
        stats: {
          totalLeads: totalLeads,
          todayCalls: todayCalls,
          converted: converted,
          pendingFollowUps: followUps.length,
        },
        followUps: followUps,
      },
    });
  } catch (err) {
    console.error('Error in telecaller dashboard:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});
// CRM dashboard
// router.get('/crm', protect, async (req, res) => {
//   try {
//     const [pipeline, totalLeads, conversionRate] = await Promise.all([
//       Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
//       Lead.countDocuments(),
//       Lead.aggregate([{ $group: { _id: null, total: { $sum: 1 }, converted: { $sum: { $cond: [{ $eq: ['$status', 'converted'] }, 1, 0] } } } }]),
//     ]);
    
//     var conversionRateValue = 0;
//     if (conversionRate[0] && conversionRate[0].total > 0) {
//       conversionRateValue = Math.round((conversionRate[0].converted / conversionRate[0].total) * 100);
//     }

//     res.json({
//       success: true,
//       data: {
//         pipeline: pipeline,
//         totalLeads: totalLeads,
//         conversionRate: conversionRateValue
//       }
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });



// GET /api/dashboard/crm - CRM Dashboard
router.get('/crm', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);

    // Get all leads (CRM user sees only assigned, admin sees all)
    const query = req.user.role === 'crm' ? { assignedTo: userId } : {};

    // ============================================
    // LEAD STATS
    // ============================================
    const [totalLeads, newLeads, contactedLeads, followUpLeads, interestedLeads, convertedLeads, lostLeads] = await Promise.all([
      Lead.countDocuments(query),
      Lead.countDocuments({ ...query, status: 'new' }),
      Lead.countDocuments({ ...query, status: 'contacted' }),
      Lead.countDocuments({ ...query, status: 'follow_up' }),
      Lead.countDocuments({ ...query, status: 'interested' }),
      Lead.countDocuments({ ...query, status: 'converted' }),
      Lead.countDocuments({ ...query, status: 'lost' }),
    ]);

    // ============================================
    // PIPELINE DATA
    // ============================================
    const pipeline = await Lead.aggregate([
      { $match: query },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // ============================================
    // LEADS BY SOURCE
    // ============================================
    const leadsBySource = await Lead.aggregate([
      { $match: query },
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 }
    ]);

    // ============================================
    // LEADS BY TEMPERATURE
    // ============================================
    const leadsByTemperature = await Lead.aggregate([
      { $match: query },
      { $group: { _id: '$temperature', count: { $sum: 1 } } }
    ]);

    // ============================================
    // CONVERSION RATE
    // ============================================
    const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

    // ============================================
    // REVENUE FROM CONVERTED LEADS
    // ============================================
    const revenueResult = await Lead.aggregate([
      { $match: { ...query, status: 'converted' } },
      { $lookup: { from: 'enrollments', localField: 'enrollmentId', foreignField: '_id', as: 'enrollment' } },
      { $unwind: { path: '$enrollment', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'payments', localField: 'enrollment.paymentId', foreignField: '_id', as: 'payment' } },
      { $unwind: { path: '$payment', preserveNullAndEmptyArrays: true } },
      { $group: { _id: null, total: { $sum: '$payment.amount' } } }
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    // ============================================
    // RECENT ACTIVITY (Last 7 days)
    // ============================================
    const recentLeads = await Lead.find(query)
      .sort('-createdAt')
      .limit(10)
      .populate('assignedTo', 'firstName lastName')
      .select('name phone status temperature createdAt');

    // ============================================
    // WEEKLY TREND
    // ============================================
    const weeklyTrend = await Lead.aggregate([
      { $match: { ...query, createdAt: { $gte: weekAgo } } },
      { $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // ============================================
    // FOLLOW-UPS TODAY
    // ============================================
    const followUpsToday = await Lead.find({
      ...query,
      followUpDate: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
    }).select('name phone status temperature followUpDate');

    // ============================================
    // AVERAGE CONVERSION TIME (days)
    // ============================================
    const avgConversionTime = await Lead.aggregate([
      { $match: { ...query, status: 'converted', convertedAt: { $exists: true } } },
      { $project: {
          days: { $divide: [{ $subtract: ['$convertedAt', '$createdAt'] }, 86400000] }
        }
      },
      { $group: { _id: null, avg: { $avg: '$days' } } }
    ]);

    // ============================================
    // TOP PERFORMING SOURCES
    // ============================================
    const topSources = await Lead.aggregate([
      { $match: { ...query, status: 'converted' } },
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalLeads,
          newLeads,
          contactedLeads,
          followUpLeads,
          interestedLeads,
          convertedLeads,
          lostLeads,
          conversionRate,
          totalRevenue,
          avgConversionDays: avgConversionTime[0]?.avg?.toFixed(1) || 0,
        },
        pipeline,
        leadsBySource,
        leadsByTemperature,
        recentLeads,
        weeklyTrend,
        followUpsToday,
        topSources,
      }
    });
  } catch (err) {
    console.error('Error fetching CRM dashboard:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});
// HR dashboard
router.get('/hr', protect, async (req, res) => {
  try {
    const { Employee } = require('../models');
    const [totalEmployees, activeEmployees, onLeave, departments] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'active' }),
      Employee.countDocuments({ status: 'on_leave' }),
      Employee.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]),
    ]);
    res.json({
      success: true,
      data: {
        totalEmployees: totalEmployees,
        activeEmployees: activeEmployees,
        onLeave: onLeave,
        departments: departments
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Partner dashboard
router.get('/partner', protect, async (req, res) => {
  try {
    const partnerId = req.user._id;
    const courses = await Course.find({ createdBy: partnerId });
    const courseIds = courses.map(function(c) { return c._id; });
    
    const [totalEnrollments, revenue] = await Promise.all([
      Enrollment.countDocuments({ courseId: { $in: courseIds } }),
      Payment.aggregate([{ $match: { courseId: { $in: courseIds }, status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    
    var revenueAmount = 0;
    if (revenue[0]) {
      revenueAmount = revenue[0].total || 0;
    }

    var commissionRate = 20;
    if (req.user.partnerDetails && req.user.partnerDetails.commissionRate) {
      commissionRate = req.user.partnerDetails.commissionRate;
    }

    res.json({
      success: true,
      data: {
        courses: courses,
        totalEnrollments: totalEnrollments,
        revenue: revenueAmount,
        commissionRate: commissionRate
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;