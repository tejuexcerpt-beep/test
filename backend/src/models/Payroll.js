const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
  // ============================================
  // Relations
  // ============================================
  employeeId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Employee', 
    required: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  // ============================================
  // Payroll Details
  // ============================================
  month: { 
    type: String, 
    required: true 
  }, // Format: "Jan-2024"
  year: { 
    type: Number, 
    required: true 
  },
  
  // ============================================
  // Salary Components
  // ============================================
  basic: { type: Number, default: 0 },
  hra: { type: Number, default: 0 },
  da: { type: Number, default: 0 },
  specialAllowance: { type: Number, default: 0 },
  bonus: { type: Number, default: 0 },
  overtime: { type: Number, default: 0 },
  otherEarnings: { type: Number, default: 0 },
  
  pf: { type: Number, default: 0 },
  esi: { type: Number, default: 0 },
  tds: { type: Number, default: 0 },
  professionalTax: { type: Number, default: 0 },
  otherDeductions: { type: Number, default: 0 },
  
  grossEarnings: { type: Number, default: 0 },
  totalDeductions: { type: Number, default: 0 },
  netPay: { type: Number, default: 0 },
  
  // ============================================
  // Status
  // ============================================
  status: { 
    type: String, 
    enum: ['draft', 'processed', 'paid', 'cancelled'],
    default: 'draft' 
  },
  processedAt: Date,
  paidAt: Date,
  processedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
  // ============================================
  // Payslip
  // ============================================
  payslipUrl: String,
  notes: String,
  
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
payrollSchema.index({ employeeId: 1, month: 1, year: 1 }, { unique: true });
payrollSchema.index({ userId: 1, month: -1 });

module.exports = mongoose.model('PayrollM', payrollSchema);