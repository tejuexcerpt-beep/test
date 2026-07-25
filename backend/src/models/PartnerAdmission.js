const mongoose = require('mongoose');

const partnerAdmissionSchema = new mongoose.Schema({
  // Relations
  partnerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  studentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  leadId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'PartnerLead' 
  },
  
  // Student Details (cached)
  firstName: { 
    type: String, 
    required: true 
  },
  lastName: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true 
  },
  phone: { 
    type: String, 
    required: true 
  },
  
  // Course Details
  courseId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Course' 
  },
  courseName: { 
    type: String 
  },
  enrollmentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Enrollment' 
  },
  
  // Admission Details
  admissionDate: { 
    type: Date, 
    default: Date.now 
  },
  status: { 
    type: String, 
    enum: ['pending', 'active', 'in_progress', 'completed', 'dropped', 'expired'], 
    default: 'active' 
  },
  
  // Progress Tracking
  progress: { 
    type: Number, 
    default: 0 
  },
  lessonsCompleted: { 
    type: Number, 
    default: 0 
  },
  totalLessons: { 
    type: Number, 
    default: 0 
  },
  lastAccessedAt: { 
    type: Date 
  },
  completedAt: { 
    type: Date 
  },
  
  // Certificate
  certificateId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Certificate' 
  },
  certificateIssued: { 
    type: Boolean, 
    default: false 
  },
  certificateIssuedAt: { 
    type: Date 
  },
  
  // Feedback
  feedbackGiven: { 
    type: Boolean, 
    default: false 
  },
  feedback: {
    rating: { 
      type: Number, 
      min: 1, 
      max: 5 
    },
    review: { 
      type: String 
    },
    submittedAt: { 
      type: Date 
    },
  },
  
  // Payment
  paymentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Payment' 
  },
  amount: { 
    type: Number 
  },
  
  // Notes
  notes: [{
    content: String,
    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User' 
    },
    createdAt: { 
      type: Date, 
      default: Date.now 
    },
  }],
  
  // Tenant
  tenantId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Tenant' 
  },
  
}, { timestamps: true });

// Indexes
partnerAdmissionSchema.index({ partnerId: 1, status: 1 });
partnerAdmissionSchema.index({ studentId: 1, partnerId: 1 });

// Virtuals
partnerAdmissionSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

partnerAdmissionSchema.virtual('isCompleted').get(function() {
  return this.status === 'completed';
});

module.exports = mongoose.model('PartnerAdmission', partnerAdmissionSchema);