const { Department, Employee } = require('../models');

// GET /api/hr/departments
exports.getDepartments = async (req, res) => {
  try {
    const { search = '', status } = req.query;
    const query = { isDeleted: { $ne: true } };
    if (status) query.status = status;
    if (search) query.name = { $regex: search, $options: 'i' };

    const departments = await Department.find(query).populate('head', 'firstName lastName').sort('name').lean();

    // Attach live employee counts
    const counts = await Employee.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));

    const data = departments.map((d) => ({ ...d, employeeCount: countMap[d.name] || 0 }));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hr/departments
exports.createDepartment = async (req, res) => {
  try {
    const { name, code, description, head, parentDepartment } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Department name is required' });

   const existing = await Department.findOne({ name, isDeleted: { $ne: true } });
    if (existing) return res.status(400).json({ success: false, message: 'Department already exists' });

    const department = await Department.create({
      name, code, description, head: head || null, parentDepartment: parentDepartment || null,
      tenantId: req.user.tenantId,
    });
    res.status(201).json({ success: true, data: department });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hr/departments/:id
exports.updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, data: department });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/hr/departments/:id
exports.deleteDepartment = async (req, res) => {
  try {
    const employeeCount = await Employee.countDocuments({ department: (await Department.findById(req.params.id))?.name, status: 'active' });
    if (employeeCount > 0) {
      return res.status(400).json({ success: false, message: `Cannot delete: ${employeeCount} active employee(s) assigned to this department` });
    }
    const department = await Department.findByIdAndUpdate(req.params.id, { isDeleted: true, status: 'inactive' }, { new: true });
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, message: 'Department deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
