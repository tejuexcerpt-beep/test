const { Announcement, Notification, Employee } = require('../models');

// GET /api/hr/notifications
// Shows notifications sent by the current HR user
exports.getSentNotifications = async (req, res) => {
  try {
    const announcements = await Announcement.find({ createdBy: req.user._id })
      .sort('-createdAt')
      .lean();
    res.json({ success: true, data: announcements });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hr/notifications/employees
// List employees to pick as notification targets
exports.getTargetEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({ status: { $ne: 'resigned' } })
      .populate('userId', 'firstName lastName email')
      .select('employeeId department designation userId')
      .lean();
    res.json({ success: true, data: employees.filter((e) => e.userId) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/notifications
// { title, message, type, link, targetEmployeeIds: string[] | 'all' }
exports.sendNotification = async (req, res) => {
  try {
    const { title, message, type, link, targetEmployeeIds } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required' });
    }

    let employees;
    if (targetEmployeeIds === 'all' || !targetEmployeeIds || targetEmployeeIds.length === 0) {
      employees = await Employee.find({ status: { $ne: 'resigned' } }).select('userId').lean();
    } else {
      employees = await Employee.find({ _id: { $in: targetEmployeeIds } }).select('userId').lean();
    }

    const userIds = employees.map((e) => e.userId).filter(Boolean);
    if (userIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid employee targets found' });
    }

    const announcement = await Announcement.create({
      title,
      message,
      type: type || 'announcement',
      targetPanels: ['hr'],
      targetUserIds: userIds,
      channels: ['in_app'],
      status: 'sent',
      sentAt: new Date(),
      sentCount: userIds.length,
      createdBy: req.user._id,
      tenantId: req.user.tenantId,
    });

    await Notification.insertMany(
      userIds.map((uid) => ({
        userId: uid,
        title,
        message,
        type: type || 'info',
        link: link || undefined,
        channel: 'in_app',
        sentAt: new Date(),
        announcementId: announcement._id,
        tenantId: req.user.tenantId,
      })),
    );

    res.status(201).json({ success: true, data: announcement });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/hr/notifications/:id
// Deletes the announcement record and all individual notifications tied to it
exports.deleteNotification = async (req, res) => {
  try {
    const announcement = await Announcement.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!announcement) return res.status(404).json({ success: false, message: 'Notification not found' });

    await Notification.deleteMany({ announcementId: announcement._id });
    await Announcement.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};