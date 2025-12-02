import express from "express";
import Member from "../models/Member.model.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/members
// @desc    Get all members
// @access  Private
router.get("/", async (req, res) => {
  try {
    const members = await Member.find().sort({ createdAt: -1 });

    // Update status for all members
    members.forEach((member) => member.updateStatus());

    res.json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/members/:id
// @desc    Get member by ID
// @access  Private
router.get("/:id", async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    member.updateStatus();

    res.json({
      success: true,
      data: member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/members/membership/:membershipId
// @desc    Get member by membership ID
// @access  Private
router.get("/membership/:membershipId", async (req, res) => {
  try {
    const member = await Member.findOne({
      membershipId: req.params.membershipId,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    member.updateStatus();

    res.json({
      success: true,
      data: member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   POST /api/members
// @desc    Create new member
// @access  Private (Admin only)
router.post("/", adminOnly, async (req, res) => {
  try {
    const { name, contact, address, aadharNo, startDate, duration } = req.body;

    // Calculate end date based on duration
    const start = new Date(startDate);
    let endDate = new Date(start);

    switch (duration) {
      case "6 months":
        endDate.setMonth(endDate.getMonth() + 6);
        break;
      case "1 year":
        endDate.setFullYear(endDate.getFullYear() + 1);
        break;
      case "2 years":
        endDate.setFullYear(endDate.getFullYear() + 2);
        break;
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid duration",
        });
    }

    const member = await Member.create({
      name,
      contact,
      address,
      aadharNo,
      startDate: start,
      endDate,
      duration,
    });

    res.status(201).json({
      success: true,
      data: member,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Aadhar number already exists",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   PUT /api/members/:id
// @desc    Update member
// @access  Private (Admin only)
router.put("/:id", adminOnly, async (req, res) => {
  try {
    const { name, contact, address, duration, startDate, status } = req.body;

    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    // Update fields
    if (name) member.name = name;
    if (contact) member.contact = contact;
    if (address) member.address = address;
    if (status) member.status = status;

    // If duration is changed, recalculate end date
    if (duration && duration !== member.duration) {
      member.duration = duration;
      const start = startDate ? new Date(startDate) : member.startDate;
      let endDate = new Date(start);

      switch (duration) {
        case "6 months":
          endDate.setMonth(endDate.getMonth() + 6);
          break;
        case "1 year":
          endDate.setFullYear(endDate.getFullYear() + 1);
          break;
        case "2 years":
          endDate.setFullYear(endDate.getFullYear() + 2);
          break;
      }

      member.endDate = endDate;
      if (startDate) member.startDate = start;
    }

    await member.save();

    res.json({
      success: true,
      data: member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   DELETE /api/members/:id
// @desc    Delete member
// @access  Private (Admin only)
router.delete("/:id", adminOnly, async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    await member.deleteOne();

    res.json({
      success: true,
      message: "Member deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
