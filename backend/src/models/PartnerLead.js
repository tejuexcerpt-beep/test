// const mongoose = require('mongoose');

// const partnerLeadSchema = new mongoose.Schema({
//   // Relations
//   partnerId: { 
//     type: mongoose.Schema.Types.ObjectId, 
//     ref: 'User', 
//     required: true 
//   },
//   studentId: { 
//     type: mongoose.Schema.Types.ObjectId, 
//     ref: 'User' 
//   },
  
//   // Student Info
//   firstName: { 
//     type: String, 
//     required: true 
//   },
//   lastName: { 
//     type: String, 
//     required: true 
//   },
//   email: { 
//     type: String, 
//     required: true 
//   },
//   phone: { 
//     type: String, 
//     required: true 
//   },
//     password: { 
//     type: String,
//     select: false // Don't return by default
//   },
//   qualification: { 
//     type: String 
//   },
//   experience: { 
//     type: Number 
//   },
//   location: { 
//     type: String 
//   },
//   interestedCourse: { 
//     type: mongoose.Schema.Types.ObjectId, 
//     ref: 'Course' 
//   },
  
//   // Source
//   source: { 
//     type: String, 
//     enum: ['website', 'referral', 'social', 'campaign', 'direct', 'api', 'manual'], 
//     default: 'direct' 
//   },
//   utmSource: String,
//   utmMedium: String,
//   utmCampaign: String,
  
//   // Lead Status
//   status: { 
//     type: String, 
//     enum: ['new', 'contacted', 'follow_up', 'interested', 'not_interested', 'converted', 'lost'], 
//     default: 'new' 
//   },
//   temperature: { 
//     type: String, 
//     enum: ['hot', 'warm', 'cold'], 
//     default: 'cold' 
//   },
  
//   // Follow-up Tracking
//   followUpDate: { 
//     type: Date 
//   },
//   followUpNotes: { 
//     type: String 
//   },
//   lastContactedAt: { 
//     type: Date 
//   },
//   callCount: { 
//     type: Number, 
//     default: 0 
//   },
  
//   // Communication History
//   communicationHistory: [{
//     type: { 
//       type: String, 
//       enum: ['call', 'email', 'whatsapp', 'sms', 'meeting', 'note'] 
//     },
//     subject: String,
//     message: String,
//     sentAt: { 
//       type: Date, 
//       default: Date.now 
//     },
//     status: { 
//       type: String, 
//       enum: ['sent', 'delivered', 'read', 'failed', 'pending'] 
//     },
//     createdBy: { 
//       type: mongoose.Schema.Types.ObjectId, 
//       ref: 'User' 
//     },
//   }],
  
//   // Notes
//   notes: [{
//     content: String,
//     createdBy: { 
//       type: mongoose.Schema.Types.ObjectId, 
//       ref: 'User' 
//     },
//     createdAt: { 
//       type: Date, 
//       default: Date.now 
//     },
//   }],
  
//   // Conversion
//   convertedAt: { 
//     type: Date 
//   },
//   admissionId: { 
//     type: mongoose.Schema.Types.ObjectId, 
//     ref: 'PartnerAdmission' 
//   },
  
//   // Tags
//   tags: [String],
  
//   // Tenant
//   tenantId: { 
//     type: mongoose.Schema.Types.ObjectId, 
//     ref: 'Tenant' 
//   },
  
// }, { timestamps: true });

// // Indexes
// partnerLeadSchema.index({ partnerId: 1, status: 1 });
// partnerLeadSchema.index({ partnerId: 1, followUpDate: 1 });
// partnerLeadSchema.index({ email: 1, partnerId: 1 });

// module.exports = mongoose.model('PartnerLead', partnerLeadSchema);












const mongoose = require('mongoose');

const partnerLeadSchema = new mongoose.Schema({
  partnerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  studentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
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
  password: { 
    type: String 
    // No select: false - we need to read it
  },
  qualification: { 
    type: String 
  },
  experience: { 
    type: Number 
  },
  location: { 
    type: String 
  },
  interestedCourse: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Course' 
  },
  
  source: { 
    type: String, 
    enum: ['website', 'referral', 'social', 'campaign', 'direct', 'api', 'manual'], 
    default: 'direct' 
  },
  utmSource: String,
  utmMedium: String,
  utmCampaign: String,
  
  status: { 
    type: String, 
    enum: ['new', 'contacted', 'follow_up', 'interested', 'not_interested', 'converted', 'lost'], 
    default: 'new' 
  },
  temperature: { 
    type: String, 
    enum: ['hot', 'warm', 'cold'], 
    default: 'cold' 
  },
  
  followUpDate: { 
    type: Date 
  },
  followUpNotes: { 
    type: String 
  },
  lastContactedAt: { 
    type: Date 
  },
  callCount: { 
    type: Number, 
    default: 0 
  },
  
  communicationHistory: [{
    type: { 
      type: String, 
      enum: ['call', 'email', 'whatsapp', 'sms', 'meeting', 'note'] 
    },
    subject: String,
    message: String,
    sentAt: { 
      type: Date, 
      default: Date.now 
    },
    status: { 
      type: String, 
      enum: ['sent', 'delivered', 'read', 'failed', 'pending'] 
    },
    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User' 
    },
  }],
  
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
  
  convertedAt: { 
    type: Date 
  },
  admissionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'PartnerAdmission' 
  },
  
  tags: [String],
  
  tenantId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Tenant' 
  },
  
}, { timestamps: true });

partnerLeadSchema.index({ partnerId: 1, status: 1 });
partnerLeadSchema.index({ partnerId: 1, followUpDate: 1 });
partnerLeadSchema.index({ email: 1, partnerId: 1 });

module.exports = mongoose.model('PartnerLead', partnerLeadSchema);