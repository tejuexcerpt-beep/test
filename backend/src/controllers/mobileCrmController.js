const User = require('../models/User');
const { Notification, AuditLog } = require('../models');

/**
 * GET /api/mobile-crm/overview
 * Summary stats: active devices, total registered devices, notifications sent, open rate
 */
exports.getOverview = async (req, res) => {
  try {
    // All users who have logged in from at least one device
    const usersWithDevices = await User.find(
      { 'devices.0': { $exists: true } },
      { devices: 1, lastActiveAt: 1, firstName: 1, lastName: 1 }
    ).lean();

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const onlineCount = usersWithDevices.filter(
      (u) => u.lastActiveAt && new Date(u.lastActiveAt) >= fiveMinutesAgo
    ).length;

    const totalDevices = usersWithDevices.reduce(
      (sum, u) => sum + (u.devices?.length || 0),
      0
    );

    // Notifications sent (in_app channel or push)
    const [totalNotifsSent, totalNotifsRead] = await Promise.all([
      Notification.countDocuments({}),
      Notification.countDocuments({ isRead: true }),
    ]);

    const openRate =
      totalNotifsSent > 0
        ? Math.round((totalNotifsRead / totalNotifsSent) * 100)
        : 0;

    res.json({
      success: true,
      data: {
        activeDevices: onlineCount,
        totalInstalls: totalDevices,
        notificationsSent: totalNotifsSent,
        avgOpenRate: `${openRate}%`,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/mobile-crm/devices
 * All users with their registered devices + online status
 */
exports.getDevices = async (req, res) => {
  try {
    const { page = 1, limit = 50, search, platform, status } = req.query;
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const query = { 'devices.0': { $exists: true } };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .select('firstName lastName email role devices lastActiveAt')
        .sort('-lastActiveAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      User.countDocuments(query),
    ]);

    // Flatten to one row per device
    let devices = [];
    for (const u of users) {
      for (const d of u.devices || []) {
        const online =
          u.lastActiveAt && new Date(u.lastActiveAt) >= fiveMinutesAgo;

        // Detect platform from deviceName (heuristic)
        let detectedPlatform = 'unknown';
        const name = (d.deviceName || '').toLowerCase();
        if (name.includes('iphone') || name.includes('ipad') || name.includes('ios')) {
          detectedPlatform = 'ios';
        } else if (
          name.includes('android') ||
          name.includes('samsung') ||
          name.includes('oneplus') ||
          name.includes('redmi') ||
          name.includes('pixel')
        ) {
          detectedPlatform = 'android';
        } else if (name.includes('windows') || name.includes('mac') || name.includes('linux')) {
          detectedPlatform = 'web';
        }

        // platform filter
        if (platform && detectedPlatform !== platform) continue;
        // status filter
        if (status === 'online' && !online) continue;
        if (status === 'offline' && online) continue;

        devices.push({
          id: d.deviceId || d._id,
          user: `${u.firstName} ${u.lastName}`,
          email: u.email,
          role: u.role,
          platform: detectedPlatform,
          model: d.deviceName || 'Unknown Device',
          appVersion: '—',        // no app version tracked yet
          lastActive: u.lastActiveAt
            ? new Date(u.lastActiveAt).toLocaleString()
            : 'Never',
          online,
        });
      }
    }

    // Platform split for overview
    const androidCount = devices.filter((d) => d.platform === 'android').length;
    const iosCount = devices.filter((d) => d.platform === 'ios').length;
    const webCount = devices.filter((d) => d.platform === 'web').length;

    res.json({
      success: true,
      data: devices,
      platformSplit: { android: androidCount, ios: iosCount, web: webCount, total: devices.length },
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/mobile-crm/notifications
 * Recent notifications sent across the system (latest 50)
 */
exports.getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 50, type } = req.query;
    const query = {};
    if (type) query.type = type;

    const skip = (Number(page) - 1) * Number(limit);

    const [notifs, total] = await Promise.all([
      Notification.find(query)
        .populate('userId', 'firstName lastName email role')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Notification.countDocuments(query),
    ]);

    // Group by title to aggregate sent/opened counts (deduplicate broadcast messages)
    const grouped = {};
    for (const n of notifs) {
      const key = n.title;
      if (!grouped[key]) {
        grouped[key] = {
          id: n._id,
          title: n.title,
          message: n.message,
          type: n.type,
          sentTo: 0,
          opened: 0,
          sentAt: n.createdAt,
          link: n.link || null,
        };
      }
      grouped[key].sentTo += 1;
      if (n.isRead) grouped[key].opened += 1;
      // keep the most recent sentAt
      if (new Date(n.createdAt) > new Date(grouped[key].sentAt)) {
        grouped[key].sentAt = n.createdAt;
      }
    }

    const result = Object.values(grouped)
      .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt))
      .slice(0, Number(limit));

    res.json({
      success: true,
      data: result,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/mobile-crm/notifications/send
 * Broadcast an in-app notification to target users
 */
exports.sendNotification = async (req, res) => {
  try {
    const { title, message, targetRoles, link, type = 'info' } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'title and message are required.' });
    }

    const roles = targetRoles && targetRoles.length > 0
      ? targetRoles
      : ['student', 'crm', 'telecaller', 'hr', 'partner'];

    const users = await User.find({ role: { $in: roles }, status: 'active' }).select('_id').lean();

    if (users.length === 0) {
      return res.status(400).json({ success: false, message: 'No active users found for target roles.' });
    }

    const notifications = users.map((u) => ({
      userId: u._id,
      title,
      message,
      type,
      link: link || null,
      channel: 'in_app',
      sentAt: new Date(),
    }));

    await Notification.insertMany(notifications, { ordered: false });

    await AuditLog.create({
      userId: req.user._id,
      action: 'broadcast_notification',
      module: 'mobile_crm',
      result: 'success',
      ip: req.ip,
    });

    res.status(201).json({
      success: true,
      message: `Notification sent to ${users.length} users.`,
      data: { sentTo: users.length },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
