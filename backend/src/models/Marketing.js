const mongoose = require('mongoose');

// ── Campaign ──────────────────────────────────────────────────────────────────
const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['email', 'sms', 'social'], default: 'email' },
    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'completed'],
      default: 'draft',
    },
    subject: { type: String, trim: true },
    senderName: { type: String, trim: true },
    senderEmail: { type: String, trim: true },
    targetSegment: { type: String, trim: true },
    scheduledDate: { type: Date },
    budget: { type: Number, default: 0 },
    description: { type: String, trim: true },
    // Analytics counters
    audienceCount: { type: Number, default: 0 },
    sentCount: { type: Number, default: 0 },
    openedCount: { type: Number, default: 0 },
    clickedCount: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  },
  { timestamps: true }
);

// ── Segment ───────────────────────────────────────────────────────────────────
const segmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    count: { type: Number, default: 0 },
    color: { type: String, default: '#6366f1' },
    filters: { type: mongoose.Schema.Types.Mixed, default: {} },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  },
  { timestamps: true }
);

// ── Email Template ────────────────────────────────────────────────────────────
const emailTemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    body: { type: String, trim: true },
    type: { type: String, enum: ['email', 'sms', 'social'], default: 'email' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  },
  { timestamps: true }
);

const Campaign = mongoose.model('Campaign', campaignSchema);
const Segment = mongoose.model('Segment', segmentSchema);
const EmailTemplate = mongoose.model('EmailTemplate', emailTemplateSchema);

module.exports = { Campaign, Segment, EmailTemplate };
