const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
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
  // Leave Details
  // ============================================
  type: { 
    type: String, 
    enum: ['casual', 'sick', 'earned', 'maternity', 'paternity', 'compensatory', 'unpaid'],
    required: true 
  },
  startDate: { 
    type: Date, 
    required: true 
  },
  endDate: { 
    type: Date, 
    required: true 
  },
  days: { 
    type: Number, 
    required: true 
  },
  reason: { 
    type: String, 
    required: true 
  },
  
  // ============================================
  // Status
  // ============================================
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending' 
  },
  approvedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  approvedAt: Date,
  rejectedReason: String,
  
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
leaveSchema.index({ employeeId: 1, status: 1 });
leaveSchema.index({ userId: 1, startDate: -1 });

module.exports = mongoose.model('Leave', leaveSchema);