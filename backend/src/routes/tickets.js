// const express = require('express');
// const router = express.Router();
// const { protect, authorize } = require('../middleware/auth');

// const modelMap = {
//   ads: 'Ad', categories: 'Category', roles: 'Role', permissions: 'Permission',
//   audit: 'AuditLog', hr: 'Employee', crm: 'Lead', telecaller: 'Lead',
//   partner: null, liveSessions: 'LiveSession', forum: 'ForumPost', tickets: 'Ticket',
//   coupons: 'Coupon', tenants: 'Tenant', reports: null, settings: 'Settings',
//   dashboard: null, enrollments: 'Enrollment', assessments: 'Assessment'
// };

// const getModel = (name) => {
//   try {
//     if (!name) return null;
//     const models = require('../models');
//     if (models[name]) return models[name];
//     if (name === 'Course') return require('../models/Course');
//     if (name === 'User') return require('../models/User');
//     return null;
//   } catch { return null; }
// };

// router.get('/', protect, async (req, res) => {
//   try {
//     const Model = getModel(modelMap['tickets']);
//     if (!Model) return res.json({ success: true, data: [], message: 'Module available' });
//     const { page=1, limit=20, search, status } = req.query;
//     const query = {};
//     if (status) query.status = status;
//     const [data, total] = await Promise.all([
//       Model.find(query).sort('-createdAt').skip((Number(page)-1)*Number(limit)).limit(Number(limit)).lean(),
//       Model.countDocuments(query)
//     ]);
//     res.json({ success: true, data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total/Number(limit)) } });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.get('/:id', protect, async (req, res) => {
//   try {
//     const Model = getModel(modelMap['tickets']);
//     if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
//     const item = await Model.findById(req.params.id).lean();
//     if (!item) return res.status(404).json({ success: false, message: 'Not found' });
//     res.json({ success: true, data: item });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.post('/', protect, async (req, res) => {
//   try {
//     const Model = getModel(modelMap['tickets']);
//     if (!Model) return res.status(400).json({ success: false, message: 'Not implemented' });
//     const item = await Model.create({ ...req.body, createdBy: req.user._id });
//     res.status(201).json({ success: true, data: item });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.put('/:id', protect, async (req, res) => {
//   try {
//     const Model = getModel(modelMap['tickets']);
//     if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
//     const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
//     if (!item) return res.status(404).json({ success: false, message: 'Not found' });
//     res.json({ success: true, data: item });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// router.delete('/:id', protect, authorize('super_admin', 'sub_admin'), async (req, res) => {
//   try {
//     const Model = getModel(modelMap['tickets']);
//     if (!Model) return res.status(404).json({ success: false, message: 'Not found' });
//     await Model.findByIdAndDelete(req.params.id);
//     res.json({ success: true, message: 'Deleted' });
//   } catch (err) { res.status(500).json({ success: false, message: err.message }); }
// });

// module.exports = router;








///jay
// routes/tickets.js
const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");

const modelMap = {
  ads: "Ad",
  categories: "Category",
  roles: "Role",
  permissions: "Permission",
  audit: "AuditLog",
  hr: "Employee",
  crm: "Lead",
  telecaller: "Lead",
  partner: null,
  liveSessions: "LiveSession",
  forum: "ForumPost",
  tickets: "Ticket",
  coupons: "Coupon",
  tenants: "Tenant",
  reports: null,
  settings: "Settings",
  dashboard: null,
  enrollments: "Enrollment",
  assessments: "Assessment",
};

const getModel = (name) => {
  try {
    if (!name) return null;
    const models = require("../models");
    if (models[name]) return models[name];
    if (name === "Course") return require("../models/Course");
    if (name === "User") return require("../models/User");
    return null;
  } catch {
    return null;
  }
};

// ============================================
// STUDENT TICKET ROUTES
// ============================================

// GET all tickets (Student)
router.get("/", protect, async (req, res) => {
  try {
    const Model = getModel(modelMap["tickets"]);
    if (!Model) {
      return res.json({ success: true, data: [], message: "Module available" });
    }

    const { page = 1, limit = 20, search, status } = req.query;
    const query = {};

    if (req.user.role === "student" || req.user.role === "user") {
      query.userId = req.user._id;
    }

    if (status) query.status = status;

    if (search) {
      query.$or = [
        { subject: { $regex: search, $options: "i" } },
        { ticketNumber: { $regex: search, $options: "i" } },
      ];
    }

    const [data, total] = await Promise.all([
      Model.find(query)
        .populate("userId", "name email")
        .populate("assignedTo", "name email")
        .sort("-createdAt")
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit))
        .lean(),
      Model.countDocuments(query),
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
});

// CREATE ticket
router.post("/", protect, async (req, res) => {
  try {
    const Model = getModel(modelMap["tickets"]);
    if (!Model) {
      return res
        .status(400)
        .json({ success: false, message: "Not implemented" });
    }

    let ticketNumber = req.body.ticketNumber;
    if (!ticketNumber) {
      const count = await Model.countDocuments();
      ticketNumber = `TKT-${String(count + 1).padStart(5, "0")}`;
    }

    const ticketData = {
      ...req.body,
      ticketNumber,
      userId: req.user._id,
    };

    const item = await Model.create(ticketData);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================
// CRM ROUTES - MUST BE BEFORE /:id
// ============================================

// GET all tickets with CRM filters
router.get(
  "/crm",
  protect,
  authorize("crm", "telecaller", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const {
        page = 1,
        limit = 20,
        search,
        status,
        priority,
        category,
        assignedTo,
        callStatus,
        temperature,
        dateFrom,
        dateTo,
        sortBy = "createdAt",
        sortOrder = "desc",
      } = req.query;

      const query = {};

      if (status) {
        const statuses = status.split(",");
        query.status = { $in: statuses };
      }

      if (priority) {
        const priorities = priority.split(",");
        query.priority = { $in: priorities };
      }

      if (category) {
        const categories = category.split(",");
        query.category = { $in: categories };
      }

      if (assignedTo) {
        if (assignedTo === "unassigned") {
          query.assignedTo = null;
        } else if (assignedTo === "me") {
          query.assignedTo = req.user._id;
        } else {
          query.assignedTo = assignedTo;
        }
      }

      if (callStatus) {
        const statuses = callStatus.split(",");
        query["crm.callStatus"] = { $in: statuses };
      }

      if (temperature) {
        const temps = temperature.split(",");
        query["crm.temperature"] = { $in: temps };
      }

      if (dateFrom) {
        query.createdAt = { ...query.createdAt, $gte: new Date(dateFrom) };
      }
      if (dateTo) {
        query.createdAt = { ...query.createdAt, $lte: new Date(dateTo) };
      }

      if (search) {
        query.$or = [
          { ticketNumber: { $regex: search, $options: "i" } },
          { subject: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ];
      }

      const sortObj = {};
      sortObj[sortBy] = sortOrder === "asc" ? 1 : -1;

      const [data, total] = await Promise.all([
        Model.find(query)
          .populate("userId", "firstName lastName email phone avatar")
          .populate("assignedTo", "firstName lastName email")
          .populate("crm.assignedBy", "firstName lastName")
          .populate("crm.callHistory.calledBy", "firstName lastName")
          .populate("crm.notes.createdBy", "firstName lastName")
          .sort(sortObj)
          .skip((Number(page) - 1) * Number(limit))
          .limit(Number(limit))
          .lean(),
        Model.countDocuments(query),
      ]);

      const stats = await Model.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            open: { $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] } },
            inProgress: {
              $sum: {
                $cond: [
                  {
                    $or: [
                      { $eq: ["$status", "in_progress"] },
                      { $eq: ["$status", "pending_user"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            resolved: {
              $sum: {
                $cond: [
                  {
                    $or: [
                      { $eq: ["$status", "resolved"] },
                      { $eq: ["$status", "closed"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            urgent: {
              $sum: { $cond: [{ $eq: ["$priority", "urgent"] }, 1, 0] },
            },
            unassigned: {
              $sum: { $cond: [{ $eq: ["$assignedTo", null] }, 1, 0] },
            },
            converted: {
              $sum: {
                $cond: [{ $eq: ["$crm.callStatus", "converted"] }, 1, 0],
              },
            },
            interested: {
              $sum: {
                $cond: [{ $eq: ["$crm.callStatus", "interested"] }, 1, 0],
              },
            },
          },
        },
      ]);

      res.json({
        success: true,
        data,
        stats: stats[0] || {
          total: 0,
          open: 0,
          inProgress: 0,
          resolved: 0,
          urgent: 0,
          unassigned: 0,
          converted: 0,
          interested: 0,
        },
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
  },
);

// GET CRM statistics
router.get(
  "/crm/stats/overview",
  protect,
  authorize("crm", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const stats = await Model.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            open: { $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] } },
            inProgress: {
              $sum: {
                $cond: [
                  {
                    $or: [
                      { $eq: ["$status", "in_progress"] },
                      { $eq: ["$status", "pending_user"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            resolved: {
              $sum: {
                $cond: [
                  {
                    $or: [
                      { $eq: ["$status", "resolved"] },
                      { $eq: ["$status", "closed"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            urgent: {
              $sum: { $cond: [{ $eq: ["$priority", "urgent"] }, 1, 0] },
            },
            unassigned: {
              $sum: { $cond: [{ $eq: ["$assignedTo", null] }, 1, 0] },
            },
            converted: {
              $sum: {
                $cond: [{ $eq: ["$crm.callStatus", "converted"] }, 1, 0],
              },
            },
            interested: {
              $sum: {
                $cond: [{ $eq: ["$crm.callStatus", "interested"] }, 1, 0],
              },
            },
          },
        },
      ]);

      const callStats = await Model.aggregate([
        { $unwind: "$crm.callHistory" },
        {
          $group: {
            _id: null,
            totalCalls: { $sum: 1 },
            avgCallsPerTicket: { $avg: { $size: "$crm.callHistory" } },
          },
        },
      ]);

      res.json({
        success: true,
        data: {
          ...stats[0],
          totalCalls: callStats[0]?.totalCalls || 0,
          avgCallsPerTicket: Math.round(callStats[0]?.avgCallsPerTicket || 0),
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// GET available telecallers
router.get(
  "/crm/telecallers",
  protect,
  authorize("crm", "admin", "super_admin"),
  async (req, res) => {
    try {
      // Import models directly using require
      const User = require("../models/User");
      const Ticket = require("../models").Ticket;

      // Find all telecallers and CRM users
      const telecallers = await User.find({
        role: { $in: ["telecaller", "crm"] },
        status: "active",
      })
        .select("firstName lastName email phone avatar role status")
        .lean();

      // Get ticket counts for each telecaller
      const telecallersWithCounts = await Promise.all(
        telecallers.map(async (telecaller) => {
          // Count assigned tickets
          const assignedTickets = await Ticket.countDocuments({
            assignedTo: telecaller._id,
            status: { $in: ["open", "in_progress", "pending_user"] },
          });

          // Count total calls made
          const callHistory = await Ticket.aggregate([
            { $match: { "crm.callHistory.calledBy": telecaller._id } },
            { $unwind: "$crm.callHistory" },
            { $match: { "crm.callHistory.calledBy": telecaller._id } },
            { $count: "total" },
          ]);

          return {
            ...telecaller,
            assignedTickets,
            totalCalls: callHistory[0]?.total || 0,
          };
        }),
      );

      res.json({ success: true, data: telecallersWithCounts });
    } catch (err) {
      console.error("Error fetching telecallers:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  },
);
// GET single ticket with CRM details
router.get(
  "/crm/:id",
  protect,
  authorize("crm", "telecaller", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const item = await Model.findById(req.params.id)
        .populate("userId", "firstName lastName email phone avatar")
        .populate("assignedTo", "firstName lastName email phone")
        .populate("crm.assignedBy", "firstName lastName")
        .populate("crm.callHistory.calledBy", "firstName lastName")
        .populate("crm.notes.createdBy", "firstName lastName")
        .populate("messages.userId", "firstName lastName email")
        .lean();

      if (!item) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      res.json({ success: true, data: item });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// ASSIGN ticket to agent
router.patch(
  "/crm/:id/assign",
  protect,
  authorize("crm", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const { assignedTo } = req.body;
      if (!assignedTo) {
        return res
          .status(400)
          .json({ success: false, message: "Assigned to is required" });
      }

      const ticket = await Model.findById(req.params.id);
      if (!ticket) {
        return res
          .status(404)
          .json({ success: false, message: "Ticket not found" });
      }

      const User = require("../models/User");
      const user = await User.findById(assignedTo);
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      const validRoles = ["crm", "telecaller", "admin", "super_admin"];
      if (!validRoles.includes(user.role)) {
        return res.status(400).json({
          success: false,
          message: "User must be CRM, Telecaller, or Admin",
        });
      }

      ticket.assignedTo = assignedTo;
      ticket.crm.assignedBy = req.user._id;
      ticket.crm.assignedAt = new Date();

      if (ticket.status === "open") {
        ticket.status = "in_progress";
      }

      await ticket.save();

      const updated = await Model.findById(req.params.id)
        .populate("assignedTo", "firstName lastName email")
        .populate("crm.assignedBy", "firstName lastName");

      res.json({
        success: true,
        message: "Ticket assigned successfully",
        data: updated,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// RECORD CALL for ticket
router.post(
  "/crm/:id/call",
  protect,
  authorize("crm", "telecaller", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const { status, temperature, notes, followUpDate } = req.body;

      const ticket = await Model.findById(req.params.id);
      if (!ticket) {
        return res
          .status(404)
          .json({ success: false, message: "Ticket not found" });
      }

      ticket.crm.callHistory.push({
        calledBy: req.user._id,
        status: status || ticket.crm.callStatus,
        temperature: temperature || ticket.crm.temperature,
        notes: notes || "",
        followUpDate: followUpDate ? new Date(followUpDate) : undefined,
        calledAt: new Date(),
      });

      if (status) ticket.crm.callStatus = status;
      if (temperature) ticket.crm.temperature = temperature;
      ticket.crm.lastCalledAt = new Date();
      ticket.crm.callCount = (ticket.crm.callCount || 0) + 1;

      if (followUpDate) {
        ticket.crm.followUpDate = new Date(followUpDate);
      }

      if (notes) {
        ticket.crm.notes.push({
          content: notes,
          createdBy: req.user._id,
          createdAt: new Date(),
        });
      }

      await ticket.save();

      const updated = await Model.findById(req.params.id)
        .populate("crm.callHistory.calledBy", "firstName lastName")
        .populate("crm.notes.createdBy", "firstName lastName");

      res.json({
        success: true,
        message: "Call recorded successfully",
        data: updated,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// ADD NOTE to ticket
router.post(
  "/crm/:id/notes",
  protect,
  authorize("crm", "telecaller", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const { content } = req.body;
      if (!content) {
        return res
          .status(400)
          .json({ success: false, message: "Note content is required" });
      }

      const ticket = await Model.findById(req.params.id);
      if (!ticket) {
        return res
          .status(404)
          .json({ success: false, message: "Ticket not found" });
      }

      ticket.crm.notes.push({
        content,
        createdBy: req.user._id,
        createdAt: new Date(),
      });

      await ticket.save();

      const updated = await Model.findById(req.params.id).populate(
        "crm.notes.createdBy",
        "firstName lastName",
      );

      res.json({
        success: true,
        message: "Note added successfully",
        data: updated,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// GET call history
router.get(
  "/crm/:id/calls",
  protect,
  authorize("crm", "telecaller", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const ticket = await Model.findById(req.params.id)
        .populate("crm.callHistory.calledBy", "firstName lastName email")
        .select("crm.callHistory ticketNumber")
        .lean();

      if (!ticket) {
        return res
          .status(404)
          .json({ success: false, message: "Ticket not found" });
      }

      res.json({
        success: true,
        data: ticket.crm.callHistory || [],
        ticketNumber: ticket.ticketNumber,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// GET notes
router.get(
  "/crm/:id/notes",
  protect,
  authorize("crm", "telecaller", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const ticket = await Model.findById(req.params.id)
        .populate("crm.notes.createdBy", "firstName lastName email")
        .select("crm.notes ticketNumber")
        .lean();

      if (!ticket) {
        return res
          .status(404)
          .json({ success: false, message: "Ticket not found" });
      }

      res.json({
        success: true,
        data: ticket.crm.notes || [],
        ticketNumber: ticket.ticketNumber,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// UPDATE call status
router.patch(
  "/crm/:id/call-status",
  protect,
  authorize("crm", "telecaller", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const { callStatus, temperature } = req.body;

      const ticket = await Model.findById(req.params.id);
      if (!ticket) {
        return res
          .status(404)
          .json({ success: false, message: "Ticket not found" });
      }

      if (callStatus) ticket.crm.callStatus = callStatus;
      if (temperature) ticket.crm.temperature = temperature;

      await ticket.save();

      res.json({
        success: true,
        message: "Call status updated successfully",
        data: {
          callStatus: ticket.crm.callStatus,
          temperature: ticket.crm.temperature,
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// ============================================
// STUDENT ROUTES - MUST BE AFTER CRM ROUTES
// ============================================

// GET single ticket (Student)
router.get("/:id", protect, async (req, res) => {
  try {
    const Model = getModel(modelMap["tickets"]);
    if (!Model) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    const item = await Model.findById(req.params.id)
      .populate("userId", "name email")
      .populate("assignedTo", "name email")
      .populate("messages.userId", "name email")
      .lean();

    if (!item) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    if (req.user.role === "student" || req.user.role === "user") {
      if (item.userId._id.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      }
    }

    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// UPDATE ticket
router.put("/:id", protect, async (req, res) => {
  try {
    const Model = getModel(modelMap["tickets"]);
    if (!Model) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    const ticket = await Model.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    if (req.user.role === "student" || req.user.role === "user") {
      if (ticket.userId.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      }
    }

    const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ADD REPLY to ticket
router.post("/:id/reply", protect, async (req, res) => {
  try {
    const Model = getModel(modelMap["tickets"]);
    if (!Model) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    const ticket = await Model.findById(req.params.id);
    if (!ticket) {
      return res
        .status(404)
        .json({ success: false, message: "Ticket not found" });
    }

    if (req.user.role === "student" || req.user.role === "user") {
      if (ticket.userId.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      }
    }

    const message = {
      userId: req.user._id,
      content: req.body.content,
      attachments: req.body.attachments || [],
      isStaff:
        req.user.role === "admin" ||
        req.user.role === "support" ||
        req.user.role === "super_admin" ||
        req.user.role === "crm" ||
        req.user.role === "telecaller",
    };

    ticket.messages.push(message);

    if (message.isStaff && ticket.status === "open") {
      ticket.status = "in_progress";
    } else if (!message.isStaff && ticket.status === "pending_user") {
      ticket.status = "in_progress";
    }

    await ticket.save();
    await ticket.populate("messages.userId", "name email");

    res.json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// UPDATE ticket status
router.patch("/:id/status", protect, async (req, res) => {
  try {
    const Model = getModel(modelMap["tickets"]);
    if (!Model) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    const { status } = req.body;
    if (!status) {
      return res
        .status(400)
        .json({ success: false, message: "Status is required" });
    }

    const ticket = await Model.findById(req.params.id);
    if (!ticket) {
      return res
        .status(404)
        .json({ success: false, message: "Ticket not found" });
    }

    if (req.user.role === "student" || req.user.role === "user") {
      if (ticket.userId.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      }
    }

    const updateData = { status };
    if (status === "resolved") {
      updateData.resolvedAt = new Date();
    } else if (status === "closed") {
      updateData.closedAt = new Date();
    }

    const updated = await Model.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE ticket (admin only)
router.delete(
  "/:id",
  protect,
  authorize("super_admin", "sub_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }
      await Model.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: "Deleted successfully" });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// GET assigned telecaller details for a ticket with full user details
router.get(
  "/crm/:id/assigned-telecaller",
  protect,
  authorize("crm", "telecaller", "admin", "super_admin"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      // Find ticket and populate assignedTo with full user details
      const ticket = await Model.findById(req.params.id)
        .populate(
          "assignedTo",
          "firstName lastName email phone avatar role status",
        )
        .lean();

      if (!ticket) {
        return res
          .status(404)
          .json({ success: false, message: "Ticket not found" });
      }

      // If no assigned telecaller
      if (!ticket.assignedTo) {
        return res.json({
          success: true,
          data: null,
          message: "No telecaller assigned to this ticket",
          isAssigned: false,
        });
      }

      // Get additional stats for the assigned telecaller
      const assignedTelecaller = ticket.assignedTo;
      const telecallerId = assignedTelecaller._id;

      // Count total tickets assigned to this telecaller
      const totalAssignedTickets = await Model.countDocuments({
        assignedTo: telecallerId,
      });

      // Count active tickets (open, in_progress, pending_user)
      const activeTickets = await Model.countDocuments({
        assignedTo: telecallerId,
        status: { $in: ["open", "in_progress", "pending_user"] },
      });

      // Count resolved tickets
      const resolvedTickets = await Model.countDocuments({
        assignedTo: telecallerId,
        status: { $in: ["resolved", "closed"] },
      });

      // Get total calls made by this telecaller
      const callHistory = await Model.aggregate([
        { $match: { "crm.callHistory.calledBy": telecallerId } },
        { $unwind: "$crm.callHistory" },
        { $match: { "crm.callHistory.calledBy": telecallerId } },
        { $count: "total" },
      ]);

      // Get recently assigned tickets
      const recentTickets = await Model.find({
        assignedTo: telecallerId,
      })
        .select("ticketNumber subject priority status createdAt")
        .sort("-createdAt")
        .limit(5)
        .lean();

      // Get call history details
      const callHistoryDetails = await Model.find({
        "crm.callHistory.calledBy": telecallerId,
      })
        .select("ticketNumber subject crm.callHistory")
        .lean();

      // Extract call records
      const callRecords = [];
      callHistoryDetails.forEach((ticket) => {
        ticket.crm.callHistory.forEach((call) => {
          if (call.calledBy.toString() === telecallerId.toString()) {
            callRecords.push({
              ticketNumber: ticket.ticketNumber,
              subject: ticket.subject,
              status: call.status,
              temperature: call.temperature,
              notes: call.notes,
              calledAt: call.calledAt,
            });
          }
        });
      });

      // Sort call records by date (most recent first)
      callRecords.sort((a, b) => new Date(b.calledAt) - new Date(a.calledAt));

      res.json({
        success: true,
        data: {
          ...assignedTelecaller,
          stats: {
            totalAssignedTickets,
            activeTickets,
            resolvedTickets,
            totalCalls: callHistory[0]?.total || 0,
            recentTickets,
            recentCalls: callRecords.slice(0, 10),
          },
        },
        isAssigned: true,
      });
    } catch (err) {
      console.error("Error fetching assigned telecaller:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// GET all users who are assigned to tickets (unique assigned users)
router.get(
  "/crm/assigned-users",
  protect,
  authorize("crm", "admin", "super_admin", "telecaller"),
  async (req, res) => {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        role,
        status = "active",
        sortBy = "name",
        sortOrder = "asc",
      } = req.query;

      const User = require("../models/User");

      const Ticket = getModel(modelMap["tickets"]);

      // Get all distinct assignedTo user IDs from tickets
      const distinctAssignedIds = await Ticket.distinct("assignedTo");

      // Remove null values
      const validIds = distinctAssignedIds.filter((id) => id !== null);

      if (validIds.length === 0) {
        return res.json({
          success: true,
          data: [],
          pagination: {
            total: 0,
            page: Number(page),
            limit: Number(limit),
            pages: 0,
          },
          message: "No users are currently assigned to any tickets",
        });
      }

      // Build query for users
      const query = {
        _id: { $in: validIds },
      };

      // Filter by role
      if (role && role !== "all") {
        query.role = role;
      }

      // Filter by status
      if (status && status !== "all") {
        query.status = status;
      }

      // Search filter
      if (search) {
        query.$or = [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ];
      }

      // Build sort object
      const sortObj = {};
      if (sortBy === "name") {
        sortObj.firstName = sortOrder === "asc" ? 1 : -1;
        sortObj.lastName = sortOrder === "asc" ? 1 : -1;
      } else {
        sortObj[sortBy] = sortOrder === "asc" ? 1 : -1;
      }

      // Get users with pagination
      const [users, total] = await Promise.all([
        User.find(query)
          .select(
            "firstName lastName email phone avatar role status createdAt updatedAt",
          )
          .sort(sortObj)
          .skip((Number(page) - 1) * Number(limit))
          .limit(Number(limit))
          .lean(),
        User.countDocuments(query),
      ]);

      // Get stats for each user
      const usersWithStats = await Promise.all(
        users.map(async (user) => {
          // Count tickets assigned to this user
          const assignedTickets = await Ticket.countDocuments({
            assignedTo: user._id,
          });

          // Count active tickets
          const activeTickets = await Ticket.countDocuments({
            assignedTo: user._id,
            status: { $in: ["open", "in_progress", "pending_user"] },
          });

          // Count resolved tickets
          const resolvedTickets = await Ticket.countDocuments({
            assignedTo: user._id,
            status: { $in: ["resolved", "closed"] },
          });

          // Count total calls made by this user
          const callHistory = await Ticket.aggregate([
            { $match: { "crm.callHistory.calledBy": user._id } },
            { $unwind: "$crm.callHistory" },
            { $match: { "crm.callHistory.calledBy": user._id } },
            { $count: "total" },
          ]);

          // Get recent tickets assigned to this user
          const recentTickets = await Ticket.find({
            assignedTo: user._id,
          })
            .select("ticketNumber subject priority status createdAt")
            .sort("-createdAt")
            .limit(5)
            .lean();

          // Get ticket status distribution
          const statusDistribution = await Ticket.aggregate([
            { $match: { assignedTo: user._id } },
            {
              $group: {
                _id: "$status",
                count: { $sum: 1 },
              },
            },
          ]);

          return {
            ...user,
            stats: {
              assignedTickets,
              activeTickets,
              resolvedTickets,
              totalCalls: callHistory[0]?.total || 0,
              recentTickets,
              statusDistribution: statusDistribution.reduce((acc, curr) => {
                acc[curr._id] = curr.count;
                return acc;
              }, {}),
            },
          };
        }),
      );

      res.json({
        success: true,
        data: usersWithStats,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit)),
        },
        filters: {
          role: role || "all",
          status: status || "all",
          search: search || "",
        },
      });
    } catch (err) {
      console.error("Error fetching assigned users:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// UPDATE CRM fields for a ticket
router.patch(
  "/crm/:id/update",
  protect,
  authorize("crm", "admin", "super_admin", "telecaller"),
  async (req, res) => {
    try {
      const Model = getModel(modelMap["tickets"]);
      if (!Model) {
        return res.status(404).json({ success: false, message: "Not found" });
      }

      const { callStatus, temperature, followUpDate, notes, assignedTo } =
        req.body;

      const ticket = await Model.findById(req.params.id);
      if (!ticket) {
        return res
          .status(404)
          .json({ success: false, message: "Ticket not found" });
      }

      // Update CRM fields
      if (callStatus !== undefined) {
        ticket.crm.callStatus = callStatus;

        // Auto-update ticket status based on call outcome
        if (callStatus === "converted") {
          ticket.status = "resolved";
          ticket.resolvedAt = new Date();
        } else if (callStatus === "lost" || callStatus === "not_interested") {
          ticket.status = "closed";
          ticket.closedAt = new Date();
        } else if (
          callStatus === "interested" ||
          callStatus === "follow_up" ||
          callStatus === "contacted"
        ) {
          ticket.status = "in_progress";
        }
      }

      if (temperature !== undefined) {
        ticket.crm.temperature = temperature;
      }

      if (followUpDate !== undefined) {
        ticket.crm.followUpDate = followUpDate ? new Date(followUpDate) : null;
      }

      // Add note if provided
      if (notes) {
        ticket.crm.notes.push({
          content: notes,
          createdBy: req.user._id,
          createdAt: new Date(),
        });
      }

      // Update assignedTo if provided
      if (assignedTo !== undefined) {
        ticket.assignedTo = assignedTo;
        if (assignedTo) {
          ticket.crm.assignedAt = new Date();
          ticket.crm.assignedBy = req.user._id;
        }
      }

      await ticket.save();

      const updated = await Model.findById(req.params.id)
        .populate("assignedTo", "firstName lastName email")
        .populate("crm.assignedBy", "firstName lastName")
        .populate("crm.notes.createdBy", "firstName lastName");

      res.json({
        success: true,
        message: "CRM fields updated successfully",
        data: updated,
      });
    } catch (err) {
      console.error("Error updating CRM fields:", err);
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

module.exports = router;
