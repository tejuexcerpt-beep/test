const { Campaign, Segment, EmailTemplate } = require('../models/Marketing');
const { AuditLog } = require('../models');

// ═══════════════════════════════════════════════════════════════════════════════
// CAMPAIGNS
// ═══════════════════════════════════════════════════════════════════════════════

exports.getCampaigns = async (req, res) => {
  try {
    const { page = 1, limit = 50, search, status, type } = req.query;
    const query = {};

    if (search) query.name = { $regex: search, $options: 'i' };
    if (status) query.status = status;
    if (type) query.type = type;

    const skip = (Number(page) - 1) * Number(limit);
    const [data, total] = await Promise.all([
      Campaign.find(query)
        .populate('createdBy', 'firstName lastName')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Campaign.countDocuments(query),
    ]);

    res.json({
      success: true,
      data,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate(
      'createdBy',
      'firstName lastName'
    );
    if (!campaign)
      return res.status(404).json({ success: false, message: 'Campaign not found.' });
    res.json({ success: true, data: campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.create({ ...req.body, createdBy: req.user._id });

    await AuditLog.create({
      userId: req.user._id,
      action: 'create',
      module: 'marketing_campaigns',
      resourceId: campaign._id,
      result: 'success',
      ip: req.ip,
    });

    res.status(201).json({ success: true, message: 'Campaign created.', data: campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!campaign)
      return res.status(404).json({ success: false, message: 'Campaign not found.' });

    await AuditLog.create({
      userId: req.user._id,
      action: 'update',
      module: 'marketing_campaigns',
      resourceId: campaign._id,
      result: 'success',
      ip: req.ip,
    });

    res.json({ success: true, message: 'Campaign updated.', data: campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCampaignStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['draft', 'active', 'paused', 'completed'];
    if (!allowed.includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status.' });

    const campaign = await Campaign.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!campaign)
      return res.status(404).json({ success: false, message: 'Campaign not found.' });

    res.json({ success: true, message: `Campaign ${status}.`, data: campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findByIdAndDelete(req.params.id);
    if (!campaign)
      return res.status(404).json({ success: false, message: 'Campaign not found.' });

    await AuditLog.create({
      userId: req.user._id,
      action: 'delete',
      module: 'marketing_campaigns',
      resourceId: req.params.id,
      result: 'success',
      ip: req.ip,
    });

    res.json({ success: true, message: 'Campaign deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// SEGMENTS
// ═══════════════════════════════════════════════════════════════════════════════

exports.getSegments = async (req, res) => {
  try {
    const { page = 1, limit = 50, search } = req.query;
    const query = {};
    if (search) query.name = { $regex: search, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const [data, total] = await Promise.all([
      Segment.find(query).sort('-createdAt').skip(skip).limit(Number(limit)).lean(),
      Segment.countDocuments(query),
    ]);

    res.json({
      success: true,
      data,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createSegment = async (req, res) => {
  try {
    const segment = await Segment.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, message: 'Segment created.', data: segment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateSegment = async (req, res) => {
  try {
    const segment = await Segment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!segment) return res.status(404).json({ success: false, message: 'Segment not found.' });
    res.json({ success: true, message: 'Segment updated.', data: segment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteSegment = async (req, res) => {
  try {
    const segment = await Segment.findByIdAndDelete(req.params.id);
    if (!segment) return res.status(404).json({ success: false, message: 'Segment not found.' });
    res.json({ success: true, message: 'Segment deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// EMAIL TEMPLATES
// ═══════════════════════════════════════════════════════════════════════════════

exports.getTemplates = async (req, res) => {
  try {
    const { page = 1, limit = 50, search } = req.query;
    const query = {};
    if (search) query.name = { $regex: search, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const [data, total] = await Promise.all([
      EmailTemplate.find(query).sort('-updatedAt').skip(skip).limit(Number(limit)).lean(),
      EmailTemplate.countDocuments(query),
    ]);

    res.json({
      success: true,
      data,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createTemplate = async (req, res) => {
  try {
    const template = await EmailTemplate.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, message: 'Template created.', data: template });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateTemplate = async (req, res) => {
  try {
    const template = await EmailTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found.' });
    res.json({ success: true, message: 'Template updated.', data: template });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteTemplate = async (req, res) => {
  try {
    const template = await EmailTemplate.findByIdAndDelete(req.params.id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found.' });
    res.json({ success: true, message: 'Template deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
