const fs = require('fs');
const path = require('path');
const { EmployeeDocument } = require('../models');

// GET /api/hr/documents
exports.getDocuments = async (req, res) => {
  try {
    const { employeeId, type, verified, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (employeeId) query.employeeId = employeeId;
    if (type) query.type = type;
    if (verified !== undefined) query.verified = verified === 'true';
    if (search) query.name = { $regex: search, $options: 'i' };

    const [data, total] = await Promise.all([
      EmployeeDocument.find(query)
        .populate({ path: 'employeeId', select: 'employeeId department designation userId', populate: { path: 'userId', select: 'firstName lastName' } })
        .sort('-createdAt')
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
      EmployeeDocument.countDocuments(query),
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

// POST /api/hr/documents (multipart/form-data: file + employeeId + type + name)
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'File is required' });
    const { employeeId, type, name } = req.body;
    if (!employeeId) return res.status(400).json({ success: false, message: 'employeeId is required' });

    const { getFileUrl } = require('../middleware/upload');
    const fileUrl = getFileUrl(req, req.file);

    const doc = await EmployeeDocument.create({
      employeeId,
      name: name || req.file.originalname,
      type: type || 'other',
      fileUrl,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedBy: req.user._id,
      tenantId: req.user.tenantId,
    });

    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/documents/:id/verify
exports.verifyDocument = async (req, res) => {
  try {
    const doc = await EmployeeDocument.findByIdAndUpdate(
      req.params.id,
      { verified: true, verifiedBy: req.user._id, verifiedAt: new Date() },
      { new: true },
    );
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/documents/:id/unverify
exports.unverifyDocument = async (req, res) => {
  try {
    const doc = await EmployeeDocument.findByIdAndUpdate(
      req.params.id,
      { verified: false, verifiedBy: null, verifiedAt: null },
      { new: true },
    );
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/hr/documents/:id
exports.deleteDocument = async (req, res) => {
  try {
    const doc = await EmployeeDocument.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    // Attempt to remove the physical file (best-effort, don't fail the request if missing)
    try {
      const relativePath = doc.fileUrl.replace('/uploads', '');
      const absPath = path.join(__dirname, '../../uploads', relativePath);
      if (fs.existsSync(absPath)) fs.unlinkSync(absPath);
    } catch (fileErr) {
      console.error('Could not delete physical file:', fileErr.message);
    }

    await EmployeeDocument.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};