const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AuditLog } = require('../models');

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate('roleId');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Token invalid. User not found.' });
    }

    if (user.status === 'suspended' || user.isBanned) {
      return res.status(403).json({ success: false, message: 'Your account has been suspended.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired.', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized for this action.`,
      });
    }
    next();
  };
};

const checkPermission = (panel, module, action) => {
  return async (req, res, next) => {
    try {
      const user = req.user;
      // Super admin has all permissions
      if (user.role === 'super_admin') return next();

      // Check role permissions
      if (user.roleId && user.roleId.permissions) {
        const { Permission } = require('../models');
        const permIds = user.roleId.permissions;
        const perm = await Permission.findOne({
          _id: { $in: permIds },
          panelName: panel,
          moduleName: module,
          actionType: action,
        });
        if (perm) return next();
      }

      // Check custom user permissions
      const permKey = `${panel}:${module}:${action}`;
      if (user.customPermissions && user.customPermissions.includes(permKey)) {
        return next();
      }

      // Log denied access
      await AuditLog.create({
        userId: user._id,
        userName: user.fullName,
        userEmail: user.email,
        action: `${action} ${module}`,
        module,
        page: panel,
        ip: req.ip,
        result: 'denied',
      });

      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.',
      });
    } catch (err) {
      next(err);
    }
  };
};

const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    }
    next();
  } catch {
    next();
  }
};

module.exports = { protect, authorize, checkPermission, optionalAuth };
