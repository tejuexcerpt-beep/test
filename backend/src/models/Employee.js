const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  // ============================================
  // Link to existing User
  // ============================================
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    unique: true 
  },
  
  // ============================================
  // Employee Identification
  // ============================================
  employeeId: { 
    type: String, 
    unique: true, 
    required: true 
  },
  department: { 
    type: String, 
    enum: [
      'Engineering',
      'Human Resources',
      'Finance',
      'Marketing',
      'Sales',
      'Operations',
      'IT',
      'Legal',
      'Product',
      'Design',
      'Quality Assurance',
      'Admin'
    ],
    default: 'Engineering'
  },
  designation: { 
    type: String,
    enum: [
      'CEO',
      'CTO',
      'CFO',
      'VP',
      'Director',
      'Manager',
      'Team Lead',
      'Senior Engineer',
      'Engineer',
      'Junior Engineer',
      'Intern',
      'Associate',
      'Analyst',
      'Specialist'
    ],
    default: 'Engineer'
  },
  grade: { 
    type: String,
    enum: ['A', 'B', 'C', 'D', 'E'],
    default: 'C'
  },
  
  // ============================================
  // Employment Details
  // ============================================
  joiningDate: { 
    type: Date, 
    required: true,
    default: Date.now
  },
  confirmationDate: Date,
  probationEndDate: Date,
  employmentType: { 
    type: String, 
    enum: ['full_time', 'part_time', 'contract', 'intern', 'consultant'],
    default: 'full_time'
  },
  reportingManager: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  branch: String,
  costCenter: String,
  
  // ============================================
  // Salary Details
  // ============================================
  salary: {
    basic: { type: Number, default: 0 },
    hra: { type: Number, default: 0 },
    da: { type: Number, default: 0 },
    specialAllowance: { type: Number, default: 0 },
    pf: { type: Number, default: 0 },
    esi: { type: Number, default: 0 },
    tds: { type: Number, default: 0 },
    grossSalary: { type: Number, default: 0 },
    netSalary: { type: Number, default: 0 },
    ctc: { type: Number, default: 0 },
  },
  
  // ============================================
  // Bank Details
  // ============================================
  bankDetails: {
    accountName: String,
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    branchName: String,
  },
  
  // ============================================
  // Documents
  // ============================================
  documents: [{
    type: { 
      type: String, 
      enum: ['aadhar', 'pan', 'passport', 'visa', 'offer_letter', 'relieving_letter', 'other'] 
    },
    url: String,
    uploadedAt: { type: Date, default: Date.now },
    verified: { type: Boolean, default: false },
  }],
  
  // ============================================
  // Assets
  // ============================================
  assets: [{
    assetType: { 
      type: String, 
      enum: ['laptop', 'monitor', 'keyboard', 'mouse', 'headset', 'mobile', 'other'] 
    },
    assetId: String,
    assignedAt: { type: Date, default: Date.now },
    returnedAt: Date,
  }],
  
  // ============================================
  // Leave Balance
  // ============================================
  leaveBalance: {
    casual: { type: Number, default: 12 },
    sick: { type: Number, default: 6 },
    earned: { type: Number, default: 0 },
    maternity: { type: Number, default: 0 },
    paternity: { type: Number, default: 0 },
    compensatory: { type: Number, default: 0 },
  },
  
  // ============================================
  // Status
  // ============================================
  status: { 
    type: String, 
    enum: ['active', 'on_leave', 'resigned', 'terminated', 'on_notice'],
    default: 'active' 
  },
  exitDate: Date,
  exitReason: String,
  
  // ============================================
  // Tenant
  // ============================================
  tenantId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Tenant' 
  },
  
}, { timestamps: true });

// ============================================
// Indexes
// ============================================
employeeSchema.index({ userId: 1 });
employeeSchema.index({ employeeId: 1 });
employeeSchema.index({ department: 1, status: 1 });
employeeSchema.index({ reportingManager: 1 });

// ============================================
// Virtuals
// ============================================
employeeSchema.virtual('fullName').get(function() {
  return this.userId ? `${this.userId.firstName} ${this.userId.lastName}` : '';
});

employeeSchema.virtual('email').get(function() {
  return this.userId ? this.userId.email : '';
});

employeeSchema.virtual('phone').get(function() {
  return this.userId ? this.userId.phone : '';
});

// ============================================
// Methods
// ============================================
employeeSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('Employee', employeeSchema);