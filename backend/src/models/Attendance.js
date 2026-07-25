const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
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
  // Attendance Details
  // ============================================
  date: { 
    type: Date, 
    required: true 
  },
  checkIn: Date,
  checkOut: Date,
  status: { 
    type: String, 
    enum: ['present', 'absent', 'half_day', 'holiday', 'leave', 'week_off'],
    default: 'present' 
  },
  overtime: { 
    type: Number, 
    default: 0 
  },
  lateArrival: { 
    type: Number, 
    default: 0 
  },
  earlyDeparture: { 
    type: Number, 
    default: 0 
  },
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
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);