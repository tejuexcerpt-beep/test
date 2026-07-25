const mongoose = require('mongoose');

// ── Task ──────────────────────────────────────────────────────────────────────
const taskSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  status:      { type: String, enum: ['todo', 'in_progress', 'done', 'cancelled'], default: 'todo' },
  priority:    { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  dueDate:     { type: Date },
  assignedTo:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  leadId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  tags:        [String],
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// ── Activity ──────────────────────────────────────────────────────────────────
const activitySchema = new mongoose.Schema({
  type:        { type: String, enum: ['call', 'email', 'meeting', 'whatsapp', 'sms', 'demo', 'visit', 'other'], default: 'call' },
  title:       { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  outcome:     { type: String, trim: true },
  duration:    { type: Number, default: 0 }, // minutes
  scheduledAt: { type: Date },
  completedAt: { type: Date },
  status:      { type: String, enum: ['scheduled', 'completed', 'cancelled', 'missed'], default: 'scheduled' },
  leadId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  contactName: { type: String, trim: true },
  contactPhone:{ type: String, trim: true },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// ── Note ──────────────────────────────────────────────────────────────────────
const noteSchema = new mongoose.Schema({
  title:       { type: String, trim: true },
  content:     { type: String, required: true, trim: true },
  color:       { type: String, default: '#fef9c3' }, // sticky note color
  isPinned:    { type: Boolean, default: false },
  leadId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  tags:        [String],
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// ── Document ──────────────────────────────────────────────────────────────────
const documentSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  fileUrl:     { type: String },
  fileType:    { type: String, trim: true }, // pdf, docx, xlsx, etc.
  fileSize:    { type: Number, default: 0 }, // bytes
  category:    { type: String, enum: ['proposal', 'contract', 'invoice', 'presentation', 'report', 'other'], default: 'other' },
  leadId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  sharedWith:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// ── Follow-Up ─────────────────────────────────────────────────────────────────
const followUpSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  notes:       { type: String, trim: true },
  followUpDate:{ type: Date, required: true },
  status:      { type: String, enum: ['pending', 'done', 'missed', 'rescheduled'], default: 'pending' },
  channel:     { type: String, enum: ['call', 'email', 'whatsapp', 'sms', 'visit'], default: 'call' },
  leadId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  contactName: { type: String, trim: true },
  contactPhone:{ type: String, trim: true },
  reminderAt:  { type: Date },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// ── Visit ─────────────────────────────────────────────────────────────────────
const visitSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  address:     { type: String, trim: true },
  city:        { type: String, trim: true },
  purpose:     { type: String, trim: true },
  outcome:     { type: String, trim: true },
  visitDate:   { type: Date, required: true },
  status:      { type: String, enum: ['planned', 'completed', 'cancelled', 'rescheduled'], default: 'planned' },
  checkInTime: { type: Date },
  checkOutTime:{ type: Date },
  lat:         { type: Number },
  lng:         { type: Number },
  leadId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  contactName: { type: String, trim: true },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

// ── Route Plan ────────────────────────────────────────────────────────────────
const routeStopSchema = new mongoose.Schema({
  order:       { type: Number, required: true },
  address:     { type: String, required: true, trim: true },
  contactName: { type: String, trim: true },
  contactPhone:{ type: String, trim: true },
  leadId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  status:      { type: String, enum: ['pending', 'visited', 'skipped'], default: 'pending' },
  notes:       { type: String, trim: true },
  lat:         { type: Number },
  lng:         { type: Number },
});

const routePlanSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  date:        { type: Date, required: true },
  startLocation:{ type: String, trim: true },
  status:      { type: String, enum: ['planned', 'in_progress', 'completed', 'cancelled'], default: 'planned' },
  stops:       [routeStopSchema],
  totalDistance:{ type: Number, default: 0 }, // km
  notes:       { type: String, trim: true },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
}, { timestamps: true });

module.exports = {
  Task:       mongoose.model('Task', taskSchema),
  Activity:   mongoose.model('Activity', activitySchema),
  CRMNote:    mongoose.model('CRMNote', noteSchema),
  CRMDoc:     mongoose.model('CRMDoc', documentSchema),
  FollowUp:   mongoose.model('FollowUp', followUpSchema),
  Visit:      mongoose.model('Visit', visitSchema),
  RoutePlan:  mongoose.model('RoutePlan', routePlanSchema),
};
