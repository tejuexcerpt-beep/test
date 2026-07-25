const mongoose = require('mongoose');

const partnerPlanSchema = new mongoose.Schema({
  partnerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true, 
    unique: true 
  },
  
  // Plan Type
  plan: { 
    type: String, 
    enum: ['trial', 'prime', 'upgrade', 'premium'], 
    default: 'trial' 
  },
  
  // Course Limits
  maxCourses: { 
    type: Number, 
    default: 1 
  },
  
  // Pricing
  price: { 
    type: Number, 
    default: 0 
  },
  
  // Duration
  startDate: { 
    type: Date, 
    default: Date.now 
  },
  endDate: { 
    type: Date 
  },
  
  // Status
  status: { 
    type: String, 
    enum: ['active', 'expired', 'cancelled', 'pending'], 
    default: 'active' 
  },
  
  // Features
  features: {
    courseManagement: { type: Boolean, default: true },
    studentManagement: { type: Boolean, default: true },
    certificateGeneration: { type: Boolean, default: true },
    emailCampaigns: { type: Boolean, default: false },
    analytics: { type: Boolean, default: false },
    support: { type: Boolean, default: true },
    customBranding: { type: Boolean, default: false },
    apiAccess: { type: Boolean, default: false },
  },
  
  // Payment Info
  subscriptionId: { 
    type: String 
  },
  paymentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Payment' 
  },
  
  // Trial Info
  isTrial: { 
    type: Boolean, 
    default: false 
  },
  trialEndDate: { 
    type: Date 
  },
  
  // Metadata
  metadata: mongoose.Schema.Types.Mixed,
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
}, { timestamps: true });

// Indexes
partnerPlanSchema.index({ partnerId: 1 });
partnerPlanSchema.index({ status: 1, endDate: 1 });

module.exports = mongoose.model('PartnerPlan', partnerPlanSchema);