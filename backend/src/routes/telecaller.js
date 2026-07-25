

// ////updated by sagar
// const express = require('express');
// const router = express.Router();
// const { protect, authorize } = require('../middleware/auth');
// const User = require('../models/User');
// const { Lead, Notification, AuditLog } = require('../models');

// // GET /api/telecaller/leads - Get assigned students for telecaller
// router.get('/leads', protect, async (req, res) => {
//   try {
//     const { page = 1, limit = 20, status, temperature } = req.query;
//     const query = {
//       role: 'student',
//       'telecallerAssignment.assignedTo': req.user._id
//     };
    
//     if (status) {
//       query['telecallerAssignment.callStatus'] = status;
//     }
//     if (temperature) {
//       query['telecallerAssignment.temperature'] = temperature;
//     }

//     const skip = (page - 1) * limit;
//     const [students, total] = await Promise.all([
//       User.find(query)
//         .select('firstName lastName email phone status createdAt hasPurchasedCourse telecallerAssignment')
//         .populate('telecallerAssignment.assignedBy', 'firstName lastName')
//         .populate('telecallerAssignment.callHistory.calledBy', 'firstName lastName')
//         .sort('-createdAt')
//         .skip(skip)
//         .limit(Number(limit))
//         .lean(),
//       User.countDocuments(query),
//     ]);

//     // Transform to match frontend expected format
//     const leads = students.map(function(s) {
//       return {
//         _id: s._id,
//         name: s.firstName + ' ' + s.lastName,
//         email: s.email,
//         phone: s.phone || '—',
//         source: s.referredBy ? 'Referral' : 'Direct',
//         status: s.telecallerAssignment?.callStatus || 'not_contacted',
//         temperature: s.telecallerAssignment?.temperature || 'cold',
//         followUpDate: s.telecallerAssignment?.followUpDate || null,
//         callCount: s.telecallerAssignment?.callCount || 0,
//         lastCalledAt: s.telecallerAssignment?.lastCalledAt || null,
//         assignedBy: s.telecallerAssignment?.assignedBy,
//         callHistory: s.telecallerAssignment?.callHistory || [],
//         hasPurchased: s.hasPurchasedCourse || false,
//         createdAt: s.createdAt,
//       };
//     });

//     res.json({
//       success: true,
//       data: leads,
//       pagination: {
//         total: total,
//         page: Number(page),
//         limit: Number(limit),
//         pages: Math.ceil(total / limit)
//       },
//     });
//   } catch (err) {
//     console.error('Error in telecaller/leads:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // POST /api/telecaller/leads/:id/disposition - Update call disposition
// router.post('/leads/:id/disposition', protect, async (req, res) => {
//   try {
//     const { status, temperature, notes, outcome, followUpDate } = req.body;
//     const studentId = req.params.id;

//     // Find the student
//     const student = await User.findById(studentId);
//     if (!student) {
//       return res.status(404).json({ success: false, message: 'Student not found' });
//     }

//     // Verify this telecaller is assigned to this student
//     if (student.telecallerAssignment?.assignedTo?.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ 
//         success: false, 
//         message: 'You are not assigned to this student' 
//       });
//     }

//     // Update call status
//     student.telecallerAssignment.callStatus = status || student.telecallerAssignment.callStatus;
//     if (temperature) student.telecallerAssignment.temperature = temperature;
//     student.telecallerAssignment.lastCalledAt = new Date();
//     if (followUpDate) student.telecallerAssignment.followUpDate = new Date(followUpDate);
//     student.telecallerAssignment.callCount = (student.telecallerAssignment.callCount || 0) + 1;

//     // Add to call history
//     student.telecallerAssignment.callHistory = student.telecallerAssignment.callHistory || [];
//     student.telecallerAssignment.callHistory.push({
//       calledBy: req.user._id,
//       status: status || student.telecallerAssignment.callStatus,
//       temperature: temperature || student.telecallerAssignment.temperature,
//       notes: notes || '',
//       outcome: outcome || '',
//       followUpDate: followUpDate ? new Date(followUpDate) : null,
//       calledAt: new Date(),
//     });

//     // If converted, mark as purchased
//     if (status === 'converted') {
//       student.hasPurchasedCourse = true;
//     }

//     await student.save();

//     // Create notification for admin if converted
//     if (status === 'converted') {
//       await Notification.create({
//         userId: student.telecallerAssignment.assignedBy,
//         title: '🎉 Student Converted!',
//         message: student.firstName + ' ' + student.lastName + ' has been converted by ' + req.user.firstName + ' ' + req.user.lastName,
//         type: 'success',
//         link: '/admin/students',
//       });
//     }

//     res.json({
//       success: true,
//       message: 'Disposition saved successfully',
//       data: {
//         student: student.toSafeObject(),
//         callStatus: student.telecallerAssignment.callStatus,
//         temperature: student.telecallerAssignment.temperature,
//         callCount: student.telecallerAssignment.callCount,
//       },
//     });
//   } catch (err) {
//     console.error('Error in disposition:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/telecaller/performance - Get telecaller performance metrics
// router.get('/performance', protect, async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     const weekStart = new Date(today);
//     weekStart.setDate(weekStart.getDate() - 7);

//     // Get all assigned students
//     const assignedStudents = await User.find({
//       role: 'student',
//       'telecallerAssignment.assignedTo': userId,
//     });

//     var totalCalls = 0;
//     assignedStudents.forEach(function(s) {
//       totalCalls = totalCalls + (s.telecallerAssignment?.callCount || 0);
//     });

//     // Week calls (using call history)
//     var weekCalls = 0;
//     assignedStudents.forEach(function(s) {
//       var history = s.telecallerAssignment?.callHistory || [];
//       history.forEach(function(h) {
//         if (h.calledAt && new Date(h.calledAt) >= weekStart) {
//           weekCalls = weekCalls + 1;
//         }
//       });
//     });

//     var converted = 0;
//     assignedStudents.forEach(function(s) {
//       if (s.telecallerAssignment?.callStatus === 'converted') {
//         converted = converted + 1;
//       }
//     });

//     // Status breakdown
//     var statusBreakdown = {};
//     assignedStudents.forEach(function(s) {
//       var status = s.telecallerAssignment?.callStatus || 'not_contacted';
//       statusBreakdown[status] = (statusBreakdown[status] || 0) + 1;
//     });

//     // Temperature breakdown
//     var temperatureBreakdown = {};
//     assignedStudents.forEach(function(s) {
//       var temp = s.telecallerAssignment?.temperature || 'cold';
//       temperatureBreakdown[temp] = (temperatureBreakdown[temp] || 0) + 1;
//     });

//     var conversionRate = 0;
//     if (assignedStudents.length > 0) {
//       conversionRate = Math.round((converted / assignedStudents.length) * 100);
//     }

//     res.json({
//       success: true,
//       data: {
//         totalLeads: assignedStudents.length,
//         totalCalls: totalCalls,
//         weekCalls: weekCalls,
//         converted: converted,
//         conversionRate: conversionRate,
//         statusBreakdown: statusBreakdown,
//         temperatureBreakdown: temperatureBreakdown,
//       },
//     });
//   } catch (err) {
//     console.error('Error in performance:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // GET /api/telecaller/leaderboard - Get telecaller leaderboard
// // GET /api/telecaller/leaderboard - Get telecaller leaderboard (accessible to telecallers as well)
// router.get('/leaderboard', protect, async (req, res) => {
//   try {
//     // Get all telecallers with their conversion stats
//     const telecallers = await User.find({ role: 'telecaller', status: 'active' })
//       .select('firstName lastName');

//     var leaderboard = [];
//     for (var i = 0; i < telecallers.length; i++) {
//       var tc = telecallers[i];
      
//       var converted = await User.countDocuments({
//         role: 'student',
//         'telecallerAssignment.assignedTo': tc._id,
//         'telecallerAssignment.callStatus': 'converted',
//       });

//       var assigned = await User.countDocuments({
//         role: 'student',
//         'telecallerAssignment.assignedTo': tc._id,
//       });

//       var conversionRate = 0;
//       if (assigned > 0) {
//         conversionRate = Math.round((converted / assigned) * 100);
//       }

//       leaderboard.push({
//         _id: tc._id,
//         name: tc.firstName + ' ' + tc.lastName,
//         conversions: converted,
//         assigned: assigned,
//         conversionRate: conversionRate,
//       });
//     }

//     // Sort by conversions descending
//     leaderboard.sort(function(a, b) {
//       return b.conversions - a.conversions;
//     });

//     res.json({
//       success: true,
//       data: leaderboard.slice(0, 10), // Top 10
//     });
//   } catch (err) {
//     console.error('Error in leaderboard:', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// module.exports = router;









//////////////////
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const { Lead, Notification, AuditLog } = require('../models');

// GET /api/telecaller/leads - Get assigned students for telecaller
router.get('/leads', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, temperature } = req.query;
    const query = {
      role: 'student',
      'telecallerAssignment.assignedTo': req.user._id
    };
    
    if (status) {
      query['telecallerAssignment.callStatus'] = status;
    }
    if (temperature) {
      query['telecallerAssignment.temperature'] = temperature;
    }

    const skip = (page - 1) * limit;
    const [students, total] = await Promise.all([
      User.find(query)
        .select('firstName lastName email phone status createdAt hasPurchasedCourse telecallerAssignment')
        .populate('telecallerAssignment.assignedBy', 'firstName lastName')
        .populate('telecallerAssignment.callHistory.calledBy', 'firstName lastName')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      User.countDocuments(query),
    ]);

    var leads = [];
    for (var i = 0; i < students.length; i++) {
      var s = students[i];
      leads.push({
        _id: s._id,
        name: s.firstName + ' ' + s.lastName,
        email: s.email,
        phone: s.phone || '—',
        source: s.referredBy ? 'Referral' : 'Direct',
        status: s.telecallerAssignment?.callStatus || 'not_contacted',
        temperature: s.telecallerAssignment?.temperature || 'cold',
        followUpDate: s.telecallerAssignment?.followUpDate || null,
        callCount: s.telecallerAssignment?.callCount || 0,
        lastCalledAt: s.telecallerAssignment?.lastCalledAt || null,
        assignedBy: s.telecallerAssignment?.assignedBy,
        callHistory: s.telecallerAssignment?.callHistory || [],
        hasPurchased: s.hasPurchasedCourse || false,
        createdAt: s.createdAt,
      });
    }

    res.json({
      success: true,
      data: leads,
      pagination: {
        total: total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit)
      },
    });
  } catch (err) {
    console.error('Error in telecaller/leads:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/telecaller/leads/:id/disposition - Update call disposition
router.post('/leads/:id/disposition', protect, async (req, res) => {
  try {
    const { status, temperature, notes, outcome, followUpDate } = req.body;
    const studentId = req.params.id;

    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    if (student.telecallerAssignment?.assignedTo?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'You are not assigned to this student' 
      });
    }

    student.telecallerAssignment.callStatus = status || student.telecallerAssignment.callStatus;
    if (temperature) student.telecallerAssignment.temperature = temperature;
    student.telecallerAssignment.lastCalledAt = new Date();
    if (followUpDate) student.telecallerAssignment.followUpDate = new Date(followUpDate);
    student.telecallerAssignment.callCount = (student.telecallerAssignment.callCount || 0) + 1;

    student.telecallerAssignment.callHistory = student.telecallerAssignment.callHistory || [];
    student.telecallerAssignment.callHistory.push({
      calledBy: req.user._id,
      status: status || student.telecallerAssignment.callStatus,
      temperature: temperature || student.telecallerAssignment.temperature,
      notes: notes || '',
      outcome: outcome || '',
      followUpDate: followUpDate ? new Date(followUpDate) : null,
      calledAt: new Date(),
    });

    if (status === 'converted') {
      student.hasPurchasedCourse = true;
    }

    await student.save();

    if (status === 'converted') {
      await Notification.create({
        userId: student.telecallerAssignment.assignedBy,
        title: '🎉 Student Converted!',
        message: student.firstName + ' ' + student.lastName + ' has been converted by ' + req.user.firstName + ' ' + req.user.lastName,
        type: 'success',
        link: '/admin/students',
      });
    }

    res.json({
      success: true,
      message: 'Disposition saved successfully',
      data: {
        student: student.toSafeObject(),
        callStatus: student.telecallerAssignment.callStatus,
        temperature: student.telecallerAssignment.temperature,
        callCount: student.telecallerAssignment.callCount,
      },
    });
  } catch (err) {
    console.error('Error in disposition:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// PERFORMANCE ROUTES (ACCESSIBLE TO BOTH TELECALLER AND ADMIN)
// ============================================

// GET /api/telecaller/performance - Get performance metrics
// - Telecaller: sees their own performance
// - Admin: sees ALL telecallers' performance
router.get('/performance', protect, async (req, res) => {
  try {
    const isAdmin = ['super_admin', 'sub_admin'].includes(req.user.role);
    const userId = req.user._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - 7);

    // If admin, get all telecallers; if telecaller, get only themselves
    let telecallerIds = [];
    if (isAdmin) {
      const telecallers = await User.find({ role: 'telecaller', status: 'active' }).select('_id firstName lastName');
      telecallerIds = telecallers.map(function(t) { return t._id; });
    } else {
      telecallerIds = [userId];
    }

    var overallStats = {
      totalLeads: 0,
      totalCalls: 0,
      weekCalls: 0,
      converted: 0,
      conversionRate: 0,
      telecallers: []
    };

    for (var i = 0; i < telecallerIds.length; i++) {
      var tcId = telecallerIds[i];
      
      // Get assigned students for this telecaller
      var assignedStudents = await User.find({
        role: 'student',
        'telecallerAssignment.assignedTo': tcId,
      });

      var tc = await User.findById(tcId).select('firstName lastName');
      var tcName = tc ? tc.firstName + ' ' + tc.lastName : 'Unknown';

      var totalCalls = 0;
      var weekCalls = 0;
      var converted = 0;
      var statusBreakdown = {};
      var temperatureBreakdown = {};

      for (var j = 0; j < assignedStudents.length; j++) {
        var s = assignedStudents[j];
        var assignment = s.telecallerAssignment || {};
        
        totalCalls = totalCalls + (assignment.callCount || 0);

        // Week calls
        var history = assignment.callHistory || [];
        for (var k = 0; k < history.length; k++) {
          var h = history[k];
          if (h.calledAt && new Date(h.calledAt) >= weekStart) {
            weekCalls = weekCalls + 1;
          }
        }

        if (assignment.callStatus === 'converted') {
          converted = converted + 1;
        }

        // Status breakdown
        var status = assignment.callStatus || 'not_contacted';
        statusBreakdown[status] = (statusBreakdown[status] || 0) + 1;

        // Temperature breakdown
        var temp = assignment.temperature || 'cold';
        temperatureBreakdown[temp] = (temperatureBreakdown[temp] || 0) + 1;
      }

      var conversionRate = 0;
      if (assignedStudents.length > 0) {
        conversionRate = Math.round((converted / assignedStudents.length) * 100);
      }

      // Add to overall stats
      overallStats.totalLeads = overallStats.totalLeads + assignedStudents.length;
      overallStats.totalCalls = overallStats.totalCalls + totalCalls;
      overallStats.weekCalls = overallStats.weekCalls + weekCalls;
      overallStats.converted = overallStats.converted + converted;

      // If admin, add individual telecaller data
      if (isAdmin) {
        overallStats.telecallers.push({
          _id: tcId,
          name: tcName,
          totalLeads: assignedStudents.length,
          totalCalls: totalCalls,
          weekCalls: weekCalls,
          converted: converted,
          conversionRate: conversionRate,
          statusBreakdown: statusBreakdown,
          temperatureBreakdown: temperatureBreakdown,
        });
      } else {
        // Telecaller sees their own breakdown
        overallStats.statusBreakdown = statusBreakdown;
        overallStats.temperatureBreakdown = temperatureBreakdown;
      }
    }

    // Calculate overall conversion rate
    if (overallStats.totalLeads > 0) {
      overallStats.conversionRate = Math.round((overallStats.converted / overallStats.totalLeads) * 100);
    }

    // Sort telecallers by conversion rate (if admin)
    if (isAdmin && overallStats.telecallers.length > 0) {
      overallStats.telecallers.sort(function(a, b) {
        return b.conversionRate - a.conversionRate;
      });
    }

    res.json({
      success: true,
      data: overallStats,
    });
  } catch (err) {
    console.error('Error in performance:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/telecaller/leaderboard - Get telecaller leaderboard (accessible to both)
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const isAdmin = ['super_admin', 'sub_admin'].includes(req.user.role);
    
    // Get all telecallers
    const telecallers = await User.find({ role: 'telecaller', status: 'active' })
      .select('firstName lastName');

    var leaderboard = [];
    for (var i = 0; i < telecallers.length; i++) {
      var tc = telecallers[i];
      
      var converted = await User.countDocuments({
        role: 'student',
        'telecallerAssignment.assignedTo': tc._id,
        'telecallerAssignment.callStatus': 'converted',
      });

      var assigned = await User.countDocuments({
        role: 'student',
        'telecallerAssignment.assignedTo': tc._id,
      });

      var conversionRate = 0;
      if (assigned > 0) {
        conversionRate = Math.round((converted / assigned) * 100);
      }

      leaderboard.push({
        _id: tc._id,
        name: tc.firstName + ' ' + tc.lastName,
        conversions: converted,
        assigned: assigned,
        conversionRate: conversionRate,
      });
    }

    // Sort by conversions descending
    leaderboard.sort(function(a, b) {
      return b.conversions - a.conversions;
    });

    // If telecaller (not admin), only show top 10
    // If admin, show all telecallers
    var resultData = leaderboard;
    if (!isAdmin) {
      resultData = leaderboard.slice(0, 10);
    }

    res.json({
      success: true,
      data: resultData,
    });
  } catch (err) {
    console.error('Error in leaderboard:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});



//r 20-7
// GET /api/telecaller/call-logs - Flattened call history for the logged-in telecaller
router.get('/call-logs', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    const students = await User.find({
      role: 'student',
      'telecallerAssignment.assignedTo': req.user._id,
    })
      .select('firstName lastName phone telecallerAssignment.callHistory')
      .lean();

    // Flatten every call entry across all assigned students into one list
    let logs = [];
    students.forEach((s) => {
      const history = s.telecallerAssignment?.callHistory || [];
      history.forEach((h) => {
        logs.push({
          studentName: `${s.firstName} ${s.lastName}`,
          phone: s.phone || '—',
          status: h.status,
          temperature: h.temperature,
          notes: h.notes,
          outcome: h.outcome,
          calledAt: h.calledAt,
        });
      });
    });

    if (status) {
      logs = logs.filter((l) => l.status === status);
    }

    // Most recent first
    logs.sort((a, b) => new Date(b.calledAt) - new Date(a.calledAt));

    const total = logs.length;
    const start = (page - 1) * limit;
    const paginated = logs.slice(start, start + Number(limit));

    res.json({
      success: true,
      data: paginated,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error('Error in call-logs:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/telecaller/follow-ups - Leads with a scheduled follow-up
router.get('/follow-ups', protect, async (req, res) => {
  try {
    const { filter = 'all' } = req.query; // all | due | upcoming
    const now = new Date();
    const startOfToday = new Date(now); startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(now); endOfToday.setHours(23, 59, 59, 999);

    const query = {
      role: 'student',
      'telecallerAssignment.assignedTo': req.user._id,
      'telecallerAssignment.followUpDate': { $ne: null },
    };

    const students = await User.find(query)
      .select('firstName lastName email phone telecallerAssignment')
      .lean();

    let followUps = students.map((s) => ({
      _id: s._id,
      name: `${s.firstName} ${s.lastName}`,
      email: s.email,
      phone: s.phone || '—',
      status: s.telecallerAssignment?.callStatus || 'not_contacted',
      temperature: s.telecallerAssignment?.temperature || 'cold',
      followUpDate: s.telecallerAssignment?.followUpDate,
      lastCalledAt: s.telecallerAssignment?.lastCalledAt || null,
    }));

    if (filter === 'due') {
      followUps = followUps.filter((f) => new Date(f.followUpDate) <= endOfToday);
    } else if (filter === 'upcoming') {
      followUps = followUps.filter((f) => new Date(f.followUpDate) > endOfToday);
    }

    // Soonest first
    followUps.sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate));

    res.json({ success: true, data: followUps });
  } catch (err) {
    console.error('Error in follow-ups:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});



module.exports = router;