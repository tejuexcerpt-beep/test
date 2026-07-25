








///////// 17-7-26-   SAGAR




const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  avatar: { type: String, default: null },
  role: { type: String, enum: ['super_admin', 'sub_admin', 'student', 'hr', 'telecaller', 'crm', 'partner', 'instructor'], default: 'student' },
  roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role' },
  customPermissions: [{ type: String }],
  panel: { type: String, enum: ['admin', 'sub-user', 'student', 'hr', 'telecaller', 'crm', 'partner'], default: 'student' },
  status: { type: String, enum: ['active', 'inactive', 'suspended', 'pending'], default: 'active' },
  isVerified: { type: Boolean, default: false },
  isEmailVerified: { type: Boolean, default: false },
kycStatus: { 
  type: String, 
  enum: ['pending', 'submitted', 'verified', 'rejected', 'not_submitted'], 
  default: 'not_submitted' 
},
kycDocuments: [{
  type: { 
    type: String, 
    enum: ['pan_card', 'aadhar_card', 'gst_certificate', 'business_license', 'bank_statement', 'profile_photo', 'other'] 
  },
  url: { type: String },
  fileName: { type: String },
  uploadedAt: { type: Date, default: Date.now },
  verified: { type: Boolean, default: false },
  verifiedAt: Date,
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  comments: String,
}],
kycSubmittedAt: Date,
kycVerifiedAt: Date,
kycRejectedAt: Date,
kycRejectionReason: String,
kycVerifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  bio: { type: String },
  designation: { type: String },
  department: { type: String },
  organization: { type: String },
  branch: { type: String },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  academicDetails: {
    qualification: String,
    institution: String,
    yearOfPassing: Number,
    specialization: String,
  },
  skills: [{ type: String }],
  interests: [{ type: String }],
  xpPoints: { type: Number, default: 0 },
  coins: { type: Number, default: 0 },
  badges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Badge' }],
  streak: { type: Number, default: 0 },
  lastActiveAt: { type: Date },
  loginHistory: [{
    ip: String,
    device: String,
    browser: String,
    loggedAt: Date,
  }],
  devices: [{
    deviceId: String,
    deviceName: String,
    lastUsed: Date,
  }],
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: { type: String, select: false },
  refreshToken: { type: String, select: false },
  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  emailVerificationToken: { type: String, select: false },
  isBanned: { type: Boolean, default: false },
  banReason: { type: String },
  ipWhitelist: [{ type: String }],
  notificationPreferences: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    whatsapp: { type: Boolean, default: false },
    inApp: { type: Boolean, default: true },
  },
  language: { type: String, default: 'en' },
  timezone: { type: String, default: 'Asia/Kolkata' },
  theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  referralCode: { type: String, unique: true, sparse: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  partnerDetails: {
    companyName: String,
    companyWebsite: String,
    gstNumber: String,
    panNumber: String,
    bankDetails: {
      accountName: String,
      accountNumber: String,
      ifscCode: String,
      bankName: String,
    },
    commissionRate: { type: Number, default: 20 },
    kycVerified: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending' },
  },
  hrDetails: {
    employeeId: String,
    joiningDate: Date,
    probationEndDate: Date,
    employmentType: { type: String, enum: ['full_time', 'part_time', 'contract', 'intern'] },
    salary: Number,
    payrollStatus: { type: String, enum: ['active', 'on_hold', 'processed'] },
  },

  // ---------------------------------------------------------------------
  // NEW: Student purchase flag + Telecaller assignment / call tracking.
  // hasPurchasedCourse should be flipped to true by your payment controller
  // as soon as a payment for this user completes (e.g. in payments.verify).
  // ---------------------------------------------------------------------
  hasPurchasedCourse: { type: Boolean, default: false },

  telecallerAssignment: {
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },   // the telecaller
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },   // the admin who assigned
    assignedAt: { type: Date, default: null },
    callStatus: {
      type: String,
      enum: ['not_contacted', 'contacted', 'interested', 'not_interested', 'follow_up', 'converted', 'lost'],
      default: 'not_contacted',
    },
    temperature: { type: String, enum: ['hot', 'warm', 'cold'], default: 'cold' },
    lastCalledAt: { type: Date, default: null },
    followUpDate: { type: Date, default: null },
    callCount: { type: Number, default: 0 },
    callHistory: [{
      calledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      status: String,
      temperature: String,
      notes: String,
      followUpDate: Date,
      calledAt: { type: Date, default: Date.now },
    }],
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Fast lookups for "students who registered but haven't purchased" and for
// "students assigned to telecaller X" — both get hit on every dashboard load.
userSchema.index({ role: 1, hasPurchasedCourse: 1, createdAt: -1 });
userSchema.index({ role: 1, 'telecallerAssignment.assignedTo': 1, 'telecallerAssignment.callStatus': 1 });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.twoFactorSecret;
  delete obj.passwordResetToken;
  delete obj.emailVerificationToken;
  return obj;
};

// Records one telecaller call against this student: bumps callCount, updates
// the current status/temperature/follow-up, and appends to the audit trail.
userSchema.methods.recordCall = async function(telecallerId, { status, temperature, notes, followUpDate }) {
  this.telecallerAssignment.callStatus = status || this.telecallerAssignment.callStatus;
  if (temperature) this.telecallerAssignment.temperature = temperature;
  this.telecallerAssignment.lastCalledAt = new Date();
  this.telecallerAssignment.followUpDate = followUpDate ? new Date(followUpDate) : null;
  this.telecallerAssignment.callCount = (this.telecallerAssignment.callCount || 0) + 1;
  this.telecallerAssignment.callHistory.push({
    calledBy: telecallerId,
    status,
    temperature,
    notes,
    followUpDate: followUpDate ? new Date(followUpDate) : undefined,
    calledAt: new Date(),
  });
  return this.save();
};

module.exports = mongoose.model('User', userSchema);