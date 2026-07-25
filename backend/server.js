require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');
const rateLimit = require('express-rate-limit');

const connectDB = require('./src/utils/db');
const { initSocket } = require('./src/socket/socketHandler');

// Route imports
const authRoutes = require('./src/routes/auth');
const userRoutes = require('./src/routes/users');
const courseRoutes = require('./src/routes/courses');
const enrollmentRoutes = require('./src/routes/enrollments');
const paymentRoutes = require('./src/routes/payments');
const assessmentRoutes = require('./src/routes/assessments');
const certificateRoutes = require('./src/routes/certificates');
const notificationRoutes = require('./src/routes/notifications');
const announcementRoutes = require('./src/routes/announcements');
const adRoutes = require('./src/routes/ads');
const categoryRoutes = require('./src/routes/categories');
const roleRoutes = require('./src/routes/roles');
const permissionRoutes = require('./src/routes/permissions');
const auditRoutes = require('./src/routes/audit');

const hrRoutes = require('./src/routes/hr');
// hr
const employeeRoutes = require('./src/routes/employees');
const departmentRoutes = require('./src/routes/departments');
const attendanceRoutes = require('./src/routes/attendance');
const leaveRoutes = require('./src/routes/leaves');
const payrollRoutes = require('./src/routes/payroll');
const documentRoutes = require('./src/routes/documents');
const onboardingRoutes = require('./src/routes/onboarding');
const performanceRoutes = require('./src/routes/performance');
const reportsHrRoutes = require('./src/routes/reportsHr');
const hrNotificationRoutes = require('./src/routes/hrNotifications');
const hrSettingsRoutes = require('./src/routes/hrSettings');
const recruitmentRoutes = require('./src/routes/recruitment');




const crmRoutes = require('./src/routes/crm');
const crmSettingsRoutes = require('./src/routes/crmSettings');
const crmSettingsController = require('./src/controllers/crmSettingsController');
const marketingRoutes = require('./src/routes/marketing');
const mobileCrmRoutes = require('./src/routes/mobileCrm');
const aiEngineRoutes  = require('./src/routes/aiEngine');
const productivityRoutes = require('./src/routes/productivity');
const { optionalAuth } = require('./src/middleware/auth');
const telecallerRoutes = require('./src/routes/telecaller');
const partnerRoutes = require('./src/routes/partner');
const analyticsRoutes = require('./src/routes/analytics');
const liveSessionRoutes = require('./src/routes/liveSessions');
const forumRoutes = require('./src/routes/forum');
const ticketRoutes = require('./src/routes/tickets');
const couponRoutes = require('./src/routes/coupons');
const tenantRoutes = require('./src/routes/tenants');
const reportRoutes = require('./src/routes/reports');
const settingsRoutes = require('./src/routes/settings');
const dashboardRoutes = require('./src/routes/dashboard');

const app = express();
const server = http.createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});
initSocket(io);
app.set('io', io);

// Connect DB
connectDB();

// Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(compression());
app.use(morgan('dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: 'Too many requests from this IP',
});
app.use('/api/', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/ads', adRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/audit', auditRoutes);





app.use('/api/hr', hrRoutes)

// mounting (hr)
app.use('/api/hr/employees', employeeRoutes);
app.use('/api/hr/departments', departmentRoutes);
app.use('/api/hr/attendance', attendanceRoutes);
app.use('/api/hr/leaves', leaveRoutes);
app.use('/api/hr/payroll', payrollRoutes);
app.use('/api/hr/documents', documentRoutes);
app.use('/api/hr/onboarding', onboardingRoutes);
app.use('/api/hr/performance', performanceRoutes);
app.use('/api/hr/reports', reportsHrRoutes);
app.use('/api/hr/notifications', hrNotificationRoutes);
app.use('/api/hr/settings', hrSettingsRoutes);
app.use('/api/hr/recruitment', recruitmentRoutes);








app.use('/api/crm', crmRoutes);
app.get('/api/crm-settings', optionalAuth, crmSettingsController.getCrmSettings);
app.put('/api/crm-settings', optionalAuth, crmSettingsController.updateCrmSettings);
app.use('/api/crm-settings', crmSettingsRoutes);
app.use('/api/marketing', marketingRoutes);
app.use('/api/mobile-crm', mobileCrmRoutes);
app.use('/api/ai-engine', aiEngineRoutes);
app.use('/api/productivity', productivityRoutes);
app.use('/api/telecaller', telecallerRoutes);
app.use('/api/partner', partnerRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/live-sessions', liveSessionRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check
app.get('/api/health', (req, res) => {
  const os = require('os');
  res.json({
    status: 'ok',
    timestamp: new Date(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: os.cpus(),
    platform: os.platform(),
    nodeVersion: process.version,
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 SMaRT Simulator Server running on port ${PORT}`);
  console.log(`📡 Socket.IO enabled`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
});

module.exports = { app, server, io };
