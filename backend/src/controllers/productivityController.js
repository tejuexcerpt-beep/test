const { Task, Activity, CRMNote, CRMDoc, FollowUp, Visit, RoutePlan } = require('../models/Productivity');
const { AuditLog } = require('../models');

// ── Generic CRUD factory ──────────────────────────────────────────────────────
function makeCrud(Model, module) {
  return {
    list: async (req, res) => {
      try {
        const { page = 1, limit = 50, search, status, leadId } = req.query;
        const query = { createdBy: req.user._id };
        if (status) query.status = status;
        if (leadId) query.leadId = leadId;
        if (search) {
          query.$or = [
            { title:       { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { content:     { $regex: search, $options: 'i' } },
            { name:        { $regex: search, $options: 'i' } },
            { contactName: { $regex: search, $options: 'i' } },
          ].filter(Boolean);
        }
        const skip = (Number(page) - 1) * Number(limit);
        const [data, total] = await Promise.all([
          Model.find(query).sort('-createdAt').skip(skip).limit(Number(limit)).lean(),
          Model.countDocuments(query),
        ]);
        res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } });
      } catch (err) { res.status(500).json({ success: false, message: err.message }); }
    },

    create: async (req, res) => {
      try {
        const doc = await Model.create({ ...req.body, createdBy: req.user._id });
        await AuditLog.create({ userId: req.user._id, action: `create_${module}`, module: 'productivity', resourceId: doc._id, result: 'success', ip: req.ip });
        res.status(201).json({ success: true, message: 'Created.', data: doc });
      } catch (err) { res.status(500).json({ success: false, message: err.message }); }
    },

    update: async (req, res) => {
      try {
        const doc = await Model.findOneAndUpdate(
          { _id: req.params.id, createdBy: req.user._id },
          req.body,
          { new: true, runValidators: true }
        );
        if (!doc) return res.status(404).json({ success: false, message: 'Not found.' });
        res.json({ success: true, message: 'Updated.', data: doc });
      } catch (err) { res.status(500).json({ success: false, message: err.message }); }
    },

    remove: async (req, res) => {
      try {
        const doc = await Model.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
        if (!doc) return res.status(404).json({ success: false, message: 'Not found.' });
        res.json({ success: true, message: 'Deleted.' });
      } catch (err) { res.status(500).json({ success: false, message: err.message }); }
    },
  };
}

exports.tasks      = makeCrud(Task,      'task');
exports.activities = makeCrud(Activity,  'activity');
exports.notes      = makeCrud(CRMNote,   'note');
exports.docs       = makeCrud(CRMDoc,    'doc');
exports.followUps  = makeCrud(FollowUp,  'follow_up');
exports.visits     = makeCrud(Visit,     'visit');
exports.routes     = makeCrud(RoutePlan, 'route');

// ── Summary for dashboard cards ───────────────────────────────────────────────
exports.getSummary = async (req, res) => {
  try {
    const uid = req.user._id;
    const today = new Date(); today.setHours(0,0,0,0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalTasks, pendingTasks, overdueTasks,
      totalActivities, todayActivities,
      totalNotes, pinnedNotes,
      totalDocs,
      pendingFollowUps, todayFollowUps,
      totalVisits, completedVisits,
      totalRoutes,
    ] = await Promise.all([
      Task.countDocuments({ createdBy: uid }),
      Task.countDocuments({ createdBy: uid, status: { $in: ['todo', 'in_progress'] } }),
      Task.countDocuments({ createdBy: uid, status: { $in: ['todo', 'in_progress'] }, dueDate: { $lt: today } }),
      Activity.countDocuments({ createdBy: uid }),
      Activity.countDocuments({ createdBy: uid, scheduledAt: { $gte: today, $lt: tomorrow } }),
      CRMNote.countDocuments({ createdBy: uid }),
      CRMNote.countDocuments({ createdBy: uid, isPinned: true }),
      CRMDoc.countDocuments({ createdBy: uid }),
      FollowUp.countDocuments({ createdBy: uid, status: 'pending' }),
      FollowUp.countDocuments({ createdBy: uid, followUpDate: { $gte: today, $lt: tomorrow } }),
      Visit.countDocuments({ createdBy: uid }),
      Visit.countDocuments({ createdBy: uid, status: 'completed' }),
      RoutePlan.countDocuments({ createdBy: uid }),
    ]);

    res.json({
      success: true,
      data: {
        tasks:     { total: totalTasks,     pending: pendingTasks,     overdue: overdueTasks },
        activities:{ total: totalActivities,today: todayActivities },
        notes:     { total: totalNotes,     pinned: pinnedNotes },
        docs:      { total: totalDocs },
        followUps: { pending: pendingFollowUps, today: todayFollowUps },
        visits:    { total: totalVisits,    completed: completedVisits },
        routes:    { total: totalRoutes },
      },
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
