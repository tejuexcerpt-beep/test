const mongoose = require('mongoose');
const PartnerPlan = require('./PartnerPlan');
const PartnerLead = require('./PartnerLead');
const PartnerAdmission = require('./PartnerAdmission');



const Employee = require('./Employee');
const Leave = require('./Leave');
const Attendance = require('./Attendance');
const Payroll = require('./Payroll');


// Role & Permission Models
const permissionSchema = new mongoose.Schema({
  panelName: { type: String, required: true },
  moduleName: { type: String, required: true },
  pageName: { type: String, required: true },
  actionType: { type: String, enum: ['view', 'add', 'edit', 'delete', 'draft', 'publish', 'approve', 'export', 'import', 'assign', 'restricted_view'], required: true },
  description: String,
}, { timestamps: true });

const roleSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: String,
  isSystemRole: { type: Boolean, default: false },
  panel: { type: String, enum: ['admin', 'sub-user', 'student', 'hr', 'telecaller', 'crm', 'partner', 'all'] },
  permissions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Permission' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Tenant Model
const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  domain: String,
  subdomain: { type: String, unique: true, sparse: true },
  logo: String,
  favicon: String,
  primaryColor: { type: String, default: '#6366f1' },
  secondaryColor: { type: String, default: '#8b5cf6' },
  plan: { type: String, enum: ['basic', 'professional', 'enterprise'], default: 'basic' },
  status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  settings: {
    timezone: { type: String, default: 'Asia/Kolkata' },
    currency: { type: String, default: 'INR' },
    language: { type: String, default: 'en' },
    features: mongoose.Schema.Types.Mixed,
  },
  licenseCount: { type: Number, default: 100 },
  licenseUsed: { type: Number, default: 0 },
  expiresAt: Date,
  billingInfo: {
    email: String,
    address: String,
    gstNumber: String,
    panNumber: String,
  },
  contactInfo: {
    email: String,
    phone: String,
    address: String,
  },
}, { timestamps: true });

// Category Model
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  description: String,
  icon: String,
  image: String,
  color: String,
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  courseCount: { type: Number, default: 0 },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Enrollment Model
const enrollmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  status: { type: String, enum: ['active', 'completed', 'dropped', 'expired', 'pending_payment'], default: 'active' },
  enrolledAt: { type: Date, default: Date.now },
  completedAt: Date,
  expiresAt: Date,
  progress: { type: Number, default: 0 },
  theoryProgress: { type: Number, default: 0 },
  practicalProgress: { type: Number, default: 0 },
  lessonsCompleted: [{ type: String }],
  lastAccessedAt: Date,
  lastLessonId: String,
  timeSpent: { type: Number, default: 0 },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  certificateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Certificate' },
  certificateIssued: { type: Boolean, default: false },
  grade: String,
  score: Number,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

// Payment Model
const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['pending', 'completed', 'failed', 'refunded', 'disputed'], default: 'pending' },
  gateway: { type: String, enum: ['razorpay', 'manual', 'free'], default: 'razorpay' },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  invoiceNumber: { type: String, unique: true, sparse: true },
  gstAmount: Number,
  discountAmount: Number,
  couponCode: String,
  couponId: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' },
  refundId: String,
  refundAmount: Number,
  refundReason: String,
  refundedAt: Date,
  paidAt: Date,
  description: String,
  metadata: mongoose.Schema.Types.Mixed,
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Certificate Models
const certificateTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  html: { type: String, required: true },
  thumbnail: String,
  fields: [{
    key: String,
    label: String,
    x: Number,
    y: Number,
    fontSize: Number,
    fontColor: String,
    fontFamily: String,
    align: String,
  }],
  backgroundColor: String,
  backgroundImage: String,
  width: { type: Number, default: 1200 },
  height: { type: Number, default: 800 },
  isDefault: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

const certificateSchema = new mongoose.Schema({
  certificateId: { type: String, unique: true, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  enrollmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Enrollment' },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'CertificateTemplate' },
  studentName: String,
  courseName: String,
  instructorName: String,
  completionDate: Date,
  grade: String,
  score: Number,
  pdfUrl: String,
  qrCode: String,
  verificationUrl: String,
  isRevoked: { type: Boolean, default: false },
  revokedAt: Date,
  revokedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  issuedAt: { type: Date, default: Date.now },
  expiresAt: Date,
  metadata: mongoose.Schema.Types.Mixed,
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Notification Model
const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'success', 'warning', 'error', 'announcement', 'reminder', 'offer', 'system'], default: 'info' },
  isRead: { type: Boolean, default: false },
  readAt: Date,
  link: String,
  icon: String,
  data: mongoose.Schema.Types.Mixed,
  channel: { type: String, enum: ['in_app', 'email', 'sms', 'whatsapp', 'push'], default: 'in_app' },
  sentAt: Date,
  announcementId: { type: mongoose.Schema.Types.ObjectId, ref: 'Announcement' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Announcement Model
const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['announcement', 'offer', 'alert', 'system', 'reminder', 'congratulation', 'custom'], default: 'announcement' },
  targetPanels: [{ type: String, enum: ['all', 'student', 'hr', 'telecaller', 'crm', 'partner', 'sub_admin'] }],
  targetUserIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  channels: [{ type: String, enum: ['in_app', 'email', 'sms', 'whatsapp', 'push', 'slack', 'teams'] }],
  attachmentUrl: String,
  scheduledAt: Date,
  sentAt: Date,
  status: { type: String, enum: ['draft', 'scheduled', 'sent', 'cancelled'], default: 'draft' },
  sentCount: { type: Number, default: 0 },
  deliveredCount: { type: Number, default: 0 },
  readCount: { type: Number, default: 0 },
  filters: {
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    locations: [String],
    roles: [String],
    lastActiveDays: Number,
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Ad Model
const adSchema = new mongoose.Schema({
  title: { type: String, required: true },
  adType: { type: String, enum: ['image', 'video', 'html_banner', 'text'], default: 'image' },
  mediaUrl: String,
  clickUrl: String,
  altText: String,
  htmlContent: String,
  startDate: Date,
  endDate: Date,
  targetPanels: [{ type: String, enum: ['student', 'hr', 'crm', 'telecaller', 'partner', 'all'] }],
  targetPages: [String],
  displayPosition: { type: String, enum: ['top', 'bottom', 'left_sidebar', 'right_sidebar', 'footer', 'overlay', 'popup', 'toast', 'sticky_bar', 'custom'], default: 'top' },
  customPosition: String,
  priority: { type: Number, default: 1 },
  status: { type: String, enum: ['active', 'inactive', 'scheduled'], default: 'inactive' },
  frequencyCap: { type: Number, default: 5 },
  deviceTarget: { type: String, enum: ['desktop', 'mobile', 'both'], default: 'both' },
  geoTarget: [String],
  impressions: { type: Number, default: 0 },
  clicks: { type: Number, default: 0 },
  price: Number,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Coupon Model
const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  description: String,
  discountType: { type: String, enum: ['percentage', 'flat'], default: 'percentage' },
  discountValue: { type: Number, required: true },
  maxDiscount: Number,
  minOrderAmount: { type: Number, default: 0 },
  usageLimit: Number,
  usageCount: { type: Number, default: 0 },
  perUserLimit: { type: Number, default: 1 },
  applicableCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  applicableCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
  startDate: Date,
  endDate: Date,
  status: { type: String, enum: ['active', 'inactive', 'expired'], default: 'active' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Assessment / Quiz Model
const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: { type: String, enum: ['mcq', 'true_false', 'fill_blank', 'short_answer', 'long_answer', 'code', 'match'], default: 'mcq' },
  options: [{ text: String, isCorrect: Boolean }],
  correctAnswer: String,
  explanation: String,
  marks: { type: Number, default: 1 },
  negativeMark: { type: Number, default: 0 },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  topic: String,
  tags: [String],
  imageUrl: String,
  codeLanguage: String,
});

const assessmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  lessonId: String,
  type: { type: String, enum: ['quiz', 'assignment', 'exam', 'practice', 'proctored'], default: 'quiz' },
  questions: [questionSchema],
  duration: { type: Number, default: 30 },
  totalMarks: Number,
  passingMarks: { type: Number, default: 70 },
  attemptLimit: { type: Number, default: 3 },
  randomize: { type: Boolean, default: true },
  negativeMarking: { type: Boolean, default: false },
  negativeMarkValue: { type: Number, default: 0 },
  startDate: Date,
  endDate: Date,
  instructions: String,
  isProctored: { type: Boolean, default: false },
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Assessment Submission
const submissionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  answers: [{
    questionId: String,
    answer: mongoose.Schema.Types.Mixed,
    isCorrect: Boolean,
    marksObtained: Number,
    timeTaken: Number,
  }],
  score: Number,
  percentage: Number,
  passed: Boolean,
  timeTaken: Number,
  startedAt: Date,
  submittedAt: Date,
  attemptNumber: { type: Number, default: 1 },
  feedback: String,
  gradedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  gradedAt: Date,
  status: { type: String, enum: ['in_progress', 'submitted', 'graded', 'flagged'], default: 'in_progress' },
  fileUrl: String,
  proctorData: mongoose.Schema.Types.Mixed,
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Forum Model
const forumPostSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['question', 'discussion', 'announcement', 'resource'], default: 'discussion' },
  tags: [String],
  attachments: [{ name: String, url: String }],
  replies: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    content: String,
    attachments: [{ name: String, url: String }],
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isAccepted: Boolean,
    createdAt: { type: Date, default: Date.now },
  }],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  views: { type: Number, default: 0 },
  isResolved: { type: Boolean, default: false },
  isPinned: { type: Boolean, default: false },
  isClosed: { type: Boolean, default: false },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Support Ticket Model

const ticketSchema = new mongoose.Schema(
  {
    // ========== BASIC TICKET FIELDS ==========
    ticketNumber: {
      type: String,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    category: {
      type: String,
      enum: [
        "technical",
        "billing",
        "course",
        "certificate",
        "account",
        "other",
      ],
      default: "other",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["open", "in_progress", "pending_user", "resolved", "closed"],
      default: "open",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // ========== CRM FIELDS ==========
    crm: {
      assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      assignedAt: {
        type: Date,
        default: null,
      },
      callStatus: {
        type: String,
        enum: [
          "not_contacted",
          "contacted",
          "interested",
          "not_interested",
          "follow_up",
          "converted",
          "lost",
        ],
        default: "not_contacted",
      },
      temperature: {
        type: String,
        enum: ["hot", "warm", "cold"],
        default: "cold",
      },
      lastCalledAt: {
        type: Date,
        default: null,
      },
      followUpDate: {
        type: Date,
        default: null,
      },
      callCount: {
        type: Number,
        default: 0,
      },
      callHistory: [
        {
          calledBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
          },
          status: String,
          temperature: String,
          notes: String,
          followUpDate: Date,
          calledAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
      notes: [
        {
          content: String,
          createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
          },
          createdAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
    },

    // ========== MESSAGES ==========
    messages: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        content: String,
        attachments: [
          {
            name: String,
            url: String,
          },
        ],
        isStaff: {
          type: Boolean,
          default: false,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    attachments: [
      {
        name: String,
        url: String,
      },
    ],
    resolvedAt: Date,
    closedAt: Date,
    satisfactionRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// ========== INDEXES ==========
// Existing indexes
ticketSchema.index({ ticketNumber: 1 });
ticketSchema.index({ userId: 1, status: 1 });
ticketSchema.index({ createdAt: -1 });

// CRM indexes
ticketSchema.index({ "crm.assignedTo": 1, status: 1 });
ticketSchema.index({ "crm.callStatus": 1 });
ticketSchema.index({ "crm.temperature": 1 });
ticketSchema.index({ "crm.followUpDate": 1 });

// ========== VIRTUALS ==========
ticketSchema.virtual("responseTime").get(function () {
  if (this.messages && this.messages.length > 0) {
    const firstResponse = this.messages.find((m) => m.isStaff);
    if (firstResponse) {
      return (firstResponse.createdAt - this.createdAt) / (1000 * 60);
    }
  }
  return null;
});

ticketSchema.virtual("lastMessage").get(function () {
  if (this.messages && this.messages.length > 0) {
    return this.messages[this.messages.length - 1];
  }
  return null;
});

// ========== PRE-SAVE HOOKS ==========
ticketSchema.pre("save", async function (next) {
  if (!this.ticketNumber) {
    const count = await mongoose.model("Ticket").countDocuments();
    const year = new Date().getFullYear();
    this.ticketNumber = `TKT-${year}-${String(count + 1).padStart(6, "0")}`;
  }
  next();
});

// ========== INSTANCE METHODS ==========

// Add message to ticket
ticketSchema.methods.addMessage = async function (
  userId,
  content,
  isStaff = false,
  attachments = [],
) {
  this.messages.push({
    userId,
    content,
    isStaff,
    attachments,
    createdAt: new Date(),
  });

  // Update status based on who replied
  if (isStaff && this.status === "open") {
    this.status = "in_progress";
  } else if (!isStaff && this.status === "pending_user") {
    this.status = "in_progress";
  }

  return this.save();
};

// Assign ticket to agent
ticketSchema.methods.assignTo = async function (assignedTo, assignedBy) {
  this.assignedTo = assignedTo;
  this.crm.assignedBy = assignedBy;
  this.crm.assignedAt = new Date();

  if (this.status === "open") {
    this.status = "in_progress";
  }

  return this.save();
};

// Record a call
ticketSchema.methods.recordCall = async function (
  calledBy,
  { status, temperature, notes, followUpDate },
) {
  this.crm.callHistory.push({
    calledBy,
    status: status || this.crm.callStatus,
    temperature: temperature || this.crm.temperature,
    notes: notes || "",
    followUpDate: followUpDate ? new Date(followUpDate) : undefined,
    calledAt: new Date(),
  });

  if (status) this.crm.callStatus = status;
  if (temperature) this.crm.temperature = temperature;
  this.crm.lastCalledAt = new Date();
  this.crm.callCount = (this.crm.callCount || 0) + 1;

  if (followUpDate) {
    this.crm.followUpDate = new Date(followUpDate);
  }

  if (notes) {
    this.crm.notes.push({
      content: notes,
      createdBy: calledBy,
      createdAt: new Date(),
    });
  }

  return this.save();
};

// Add note
ticketSchema.methods.addNote = async function (content, createdBy) {
  this.crm.notes.push({
    content,
    createdBy,
    createdAt: new Date(),
  });
  return this.save();
};

// Close ticket
ticketSchema.methods.close = async function () {
  this.status = "closed";
  this.closedAt = new Date();
  return this.save();
};

// Resolve ticket
ticketSchema.methods.resolve = async function () {
  this.status = "resolved";
  this.resolvedAt = new Date();
  return this.save();
};

// ========== STATIC METHODS ==========

// Get ticket statistics
ticketSchema.statics.getStats = async function (filter = {}) {
  const result = await this.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        open: { $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] } },
        inProgress: {
          $sum: {
            $cond: [
              {
                $or: [
                  { $eq: ["$status", "in_progress"] },
                  { $eq: ["$status", "pending_user"] },
                ],
              },
              1,
              0,
            ],
          },
        },
        resolved: {
          $sum: {
            $cond: [
              {
                $or: [
                  { $eq: ["$status", "resolved"] },
                  { $eq: ["$status", "closed"] },
                ],
              },
              1,
              0,
            ],
          },
        },
        urgent: { $sum: { $cond: [{ $eq: ["$priority", "urgent"] }, 1, 0] } },
        unassigned: { $sum: { $cond: [{ $eq: ["$assignedTo", null] }, 1, 0] } },
        converted: {
          $sum: { $cond: [{ $eq: ["$crm.callStatus", "converted"] }, 1, 0] },
        },
        interested: {
          $sum: { $cond: [{ $eq: ["$crm.callStatus", "interested"] }, 1, 0] },
        },
      },
    },
  ]);
  return (
    result[0] || {
      total: 0,
      open: 0,
      inProgress: 0,
      resolved: 0,
      urgent: 0,
      unassigned: 0,
      converted: 0,
      interested: 0,
    }
  );
};

// Search tickets
ticketSchema.statics.search = async function (searchTerm, filter = {}) {
  const query = {
    ...filter,
    $or: [
      { ticketNumber: { $regex: searchTerm, $options: "i" } },
      { subject: { $regex: searchTerm, $options: "i" } },
      { description: { $regex: searchTerm, $options: "i" } },
    ],
  };

  return this.find(query)
    .populate("userId", "firstName lastName email")
    .populate("assignedTo", "firstName lastName email")
    .sort("-createdAt");
};

// Get tickets by telecaller
ticketSchema.statics.getByTelecaller = async function (telecallerId) {
  return this.find({
    assignedTo: telecallerId,
    status: { $in: ["open", "in_progress", "pending_user"] },
  })
    .populate("userId", "firstName lastName email phone")
    .sort("-createdAt");
};
// Audit Log Model
const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: String,
  userEmail: String,
  action: { type: String, required: true },
  module: String,
  page: String,
  resourceId: String,
  resourceType: String,
  before: mongoose.Schema.Types.Mixed,
  after: mongoose.Schema.Types.Mixed,
  ip: String,
  userAgent: String,
  result: { type: String, enum: ['success', 'failed', 'denied'], default: 'success' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

  
// // HR Models
// const employeeSchema = new mongoose.Schema({
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   employeeId: { type: String, unique: true, required: true },
//   department: String,
//   designation: String,
//   grade: String,
//   joiningDate: Date,
//   confirmationDate: Date,
//   probationEndDate: Date,
//   employmentType: { type: String, enum: ['full_time', 'part_time', 'contract', 'intern', 'consultant'] },
//   reportingManager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
//   branch: String,
//   costCenter: String,
//   salary: {
//     basic: Number,
//     hra: Number,
//     da: Number,
//     specialAllowance: Number,
//     pf: Number,
//     esi: Number,
//     tds: Number,
//     grossSalary: Number,
//     netSalary: Number,
//     ctc: Number,
//   },
//   bankDetails: {
//     accountName: String,
//     accountNumber: String,
//     ifscCode: String,
//     bankName: String,
//     branchName: String,
//   },
//   documents: [{
//     type: String,
//     url: String,
//     uploadedAt: Date,
//     verified: Boolean,
//   }],
//   assets: [{
//     assetType: String,
//     assetId: String,
//     assignedAt: Date,
//     returnedAt: Date,
//   }],
//   leaveBalance: {
//     casual: { type: Number, default: 12 },
//     sick: { type: Number, default: 6 },
//     earned: { type: Number, default: 0 },
//     maternity: { type: Number, default: 0 },
//     paternity: { type: Number, default: 0 },
//   },
//   status: { type: String, enum: ['active', 'on_leave', 'resigned', 'terminated', 'on_notice'], default: 'active' },
//   exitDate: Date,
//   exitReason: String,
//   tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
// }, { timestamps: true });

// Department Model
const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, trim: true, uppercase: true },
  description: String,
  head: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  parentDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// // Attendance Model
// const attendanceSchema = new mongoose.Schema({
//   employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
//   date: { type: Date, required: true },
//   status: {
//     type: String,
//     enum: ['present', 'absent', 'late', 'half_day', 'on_leave', 'work_from_home', 'holiday'],
//     default: 'present',
//   },
//   checkIn: Date,
//   checkOut: Date,
//   workHours: { type: Number, default: 0 },
//   location: {
//     checkInLocation: String,
//     checkOutLocation: String,
//     ip: String,
//   },
//   remarks: String,
//   approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
//   tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
// }, { timestamps: true });

// attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

// // Leave Model
// const leaveSchema = new mongoose.Schema({
//   employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
//   leaveType: {
//     type: String,
//     enum: ['casual', 'sick', 'earned', 'maternity', 'paternity', 'unpaid', 'other'],
//     default: 'casual',
//   },
//   startDate: { type: Date, required: true },
//   endDate: { type: Date, required: true },
//   days: { type: Number, required: true },
//   reason: String,
//   status: {
//     type: String,
//     enum: ['pending', 'approved', 'rejected', 'cancelled'],
//     default: 'pending',
//   },
//   appliedAt: { type: Date, default: Date.now },
//   approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
//   approvedAt: Date,
//   rejectionReason: String,
//   attachmentUrl: String,
//   tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
// }, { timestamps: true });

// Payroll Model
// const payrollSchema = new mongoose.Schema({
//   employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
//   month: { type: Number, required: true }, // 1-12
//   year: { type: Number, required: true },
//   basic: { type: Number, default: 0 },
//   hra: { type: Number, default: 0 },
//   da: { type: Number, default: 0 },
//   specialAllowance: { type: Number, default: 0 },
//   otherAllowances: { type: Number, default: 0 },
//   bonus: { type: Number, default: 0 },
//   grossSalary: { type: Number, default: 0 },
//   pf: { type: Number, default: 0 },
//   esi: { type: Number, default: 0 },
//   tds: { type: Number, default: 0 },
//   professionalTax: { type: Number, default: 0 },
//   otherDeductions: { type: Number, default: 0 },
//   totalDeductions: { type: Number, default: 0 },
//   netSalary: { type: Number, default: 0 },
//   workingDays: Number,
//   presentDays: Number,
//   lopDays: { type: Number, default: 0 }, // loss of pay days
//   status: {
//     type: String,
//     enum: ['pending', 'paid', 'unpaid'],
//     default: 'pending'
//   },
//   generatedAt: { type: Date },
//   paidAt: { type: Date },
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
// tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }, // optional, matches User schema
// }, { timestamps: true });   // ✅ THIS closing was missing




// Employee Document Model
const employeeDocumentSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['id_proof', 'address_proof', 'resume', 'offer_letter', 'contract', 'education_certificate', 'experience_letter', 'pan_card', 'bank_proof', 'other'],
    default: 'other',
  },
  fileUrl: { type: String, required: true },
  fileName: String,
  mimeType: String,
  size: Number,
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verified: { type: Boolean, default: false },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: Date,
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });


// Onboarding Model
const onboardingTaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  category: {
    type: String,
    enum: ['documentation', 'it_setup', 'hr', 'training', 'compliance', 'other'],
    default: 'other',
  },
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  dueDate: Date,
  completedAt: Date,
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const onboardingSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, unique: true },
  startDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['in_progress', 'completed', 'on_hold'], default: 'in_progress' },
  tasks: [onboardingTaskSchema],
  notes: String,
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// ===============================
// Performance Review Schema
// ===============================
const performanceReviewSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true,
  },
  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reviewPeriod: {
    type: String,
    required: true,
  },
  reviewDate: {
    type: Date,
    default: Date.now,
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true,
  },
  strengths: String,
  weaknesses: String,
  goals: [String],
  comments: String,
  status: {
    type: String,
    enum: ['draft', 'submitted', 'approved'],
    default: 'draft',
  },
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
  },
}, { timestamps: true });


// ===============================
// Job Schema
// ===============================
const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
  },
  designation: String,
  location: String,
  employmentType: {
    type: String,
    enum: ['full_time', 'part_time', 'contract', 'intern'],
    default: 'full_time',
  },
  experience: String,
  salaryMin: Number,
  salaryMax: Number,
  vacancies: {
    type: Number,
    default: 1,
  },
  description: String,
  skills: [String],
  status: {
    type: String,
    enum: ['open', 'closed', 'draft'],
    default: 'open',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
  },
}, { timestamps: true });


// ===============================
// Candidate Schema
// ===============================
const candidateSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
  },
  name: {
    type: String,
    required: true,
  },
  email: String,
  phone: String,
  resumeUrl: String,
  experience: Number,
  qualification: String,
  skills: [String],
  status: {
    type: String,
    enum: [
      'applied',
      'screening',
      'shortlisted',
      'interview',
      'selected',
      'rejected',
      'hired',
    ],
    default: 'applied',
  },
  remarks: String,
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
  },
}, { timestamps: true });


// ===============================
// Interview Schedule Schema
// ===============================
const interviewScheduleSchema = new mongoose.Schema({
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true,
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
  },
  interviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  interviewDate: {
    type: Date,
    required: true,
  },
  mode: {
    type: String,
    enum: ['online', 'offline', 'phone'],
    default: 'online',
  },
  meetingLink: String,
  location: String,
  feedback: String,
  rating: {
    type: Number,
    min: 1,
    max: 5,
  },
  result: {
    type: String,
    enum: ['pending', 'selected', 'rejected', 'hold'],
    default: 'pending',
  },
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
  },
}, { timestamps: true });

















// CRM Lead Model
const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: String,
  phone: { type: String, required: true },
  source: { type: String, enum: ['website', 'referral', 'social_media', 'ad', 'walk_in', 'webinar', 'api', 'manual', 'whatsapp'], default: 'manual' },
  utmSource: String,
  utmMedium: String,
  utmCampaign: String,
  status: { type: String, enum: ['new', 'contacted', 'follow_up', 'interested', 'not_interested', 'converted', 'lost', 'callback'], default: 'new' },
  temperature: { type: String, enum: ['hot', 'warm', 'cold'], default: 'cold' },
  score: { type: Number, default: 0 },
  interestedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: [{
    content: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
  }],
  activities: [{
    type: { type: String, enum: ['call', 'email', 'sms', 'whatsapp', 'meeting', 'note'] },
    description: String,
    outcome: String,
    scheduledAt: Date,
    completedAt: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now },
  }],
  followUpDate: Date,
  convertedAt: Date,
  enrollmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Enrollment' },
  callRecordings: [{ url: String, duration: Number, recordedAt: Date }],
  tags: [String],
  city: String,
  qualification: String,
  experience: Number,
  occupation: String,
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Live Session Model
const liveSessionSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  title: { type: String, required: true },
  description: String,
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionType: { type: String, enum: ['theory_lecture', 'practical_lab', 'qa', 'workshop'], default: 'theory_lecture' },
  platform: { type: String, enum: ['zoom', 'google_meet', 'teams', 'webrtc'], default: 'zoom' },
  meetingLink: String,
  meetingId: String,
  password: String,
  scheduledAt: { type: Date, required: true },
  duration: { type: Number, default: 60 },
  maxParticipants: Number,
  status: { type: String, enum: ['scheduled', 'live', 'completed', 'cancelled'], default: 'scheduled' },
  recordingUrl: String,
  resources: [{ name: String, url: String }],
  attendance: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    joinedAt: Date,
    leftAt: Date,
    duration: Number,
  }],
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Progress Tracking
const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  lessonId: { type: String, required: true },
  sectionId: String,
  moduleId: String,
  completed: { type: Boolean, default: false },
  completedAt: Date,
  timeSpent: { type: Number, default: 0 },
  watchedPercent: { type: Number, default: 0 },
  lastWatchPosition: { type: Number, default: 0 },
  notes: String,
  bookmarked: { type: Boolean, default: false },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

progressSchema.index({ userId: 1, courseId: 1, lessonId: 1 }, { unique: true });

// Rating & Review
const reviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  review: String,
  isVerified: { type: Boolean, default: false },
  isPublic: { type: Boolean, default: true },
  helpfulCount: { type: Number, default: 0 },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

reviewSchema.index({ userId: 1, courseId: 1 }, { unique: true });

// Chat Message Model (Socket.IO persistence)
const messageSchema = new mongoose.Schema({
  roomId: { type: String, required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  content: { type: String, required: true },
  type: { type: String, enum: ['text', 'file', 'image', 'system'], default: 'text' },
  fileUrl: String,
  isRead: { type: Boolean, default: false },
  readAt: Date,
  panel: String,
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// Settings Model
const settingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: mongoose.Schema.Types.Mixed,
  type: { type: String, enum: ['string', 'number', 'boolean', 'object', 'array'], default: 'string' },
  category: String,
  description: String,
  isPublic: { type: Boolean, default: false },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

module.exports = {
   PartnerPlan,
  PartnerLead,
  PartnerAdmission,
  Permission: mongoose.model('Permission', permissionSchema),
  Role: mongoose.model('Role', roleSchema),
  Tenant: mongoose.model('Tenant', tenantSchema),
  Category: mongoose.model('Category', categorySchema),
  Enrollment: mongoose.model('Enrollment', enrollmentSchema),
  Payment: mongoose.model('Payment', paymentSchema),
  CertificateTemplate: mongoose.model('CertificateTemplate', certificateTemplateSchema),
  Certificate: mongoose.model('Certificate', certificateSchema),
  Notification: mongoose.model('Notification', notificationSchema),
  Announcement: mongoose.model('Announcement', announcementSchema),
  Ad: mongoose.model('Ad', adSchema),
  Coupon: mongoose.model('Coupon', couponSchema),
  Assessment: mongoose.model('Assessment', assessmentSchema),
  Submission: mongoose.model('Submission', submissionSchema),
  ForumPost: mongoose.model('ForumPost', forumPostSchema),
  Ticket: mongoose.model('Ticket', ticketSchema),
  AuditLog: mongoose.model('AuditLog', auditLogSchema),
  // Employee: mongoose.model('Employee', employeeSchema),


  Department: mongoose.model('Department', departmentSchema),
  // Attendance: mongoose.model('Attendance', attendanceSchema),
  // Leave: mongoose.model('Leave', leaveSchema),
  // Payroll: mongoose.model('Payroll', payrollSchema),
  EmployeeDocument: mongoose.model('EmployeeDocument', employeeDocumentSchema),
  Onboarding: mongoose.model('Onboarding', onboardingSchema),
  PerformanceReview: mongoose.model('PerformanceReview', performanceReviewSchema),
   Job: mongoose.model('Job', jobSchema),
  Candidate: mongoose.model('Candidate', candidateSchema),
  InterviewSchedule: mongoose.model('InterviewSchedule', interviewScheduleSchema),





 Employee,
  Leave,
  Attendance,
  Payroll,




  Lead: mongoose.model('Lead', leadSchema),
  LiveSession: mongoose.model('LiveSession', liveSessionSchema),
  Progress: mongoose.model('Progress', progressSchema),
  Review: mongoose.model('Review', reviewSchema),
  Message: mongoose.model('Message', messageSchema),
  Settings: mongoose.model('Settings', settingsSchema),
};
