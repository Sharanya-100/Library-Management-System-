import express from "express";
import Transaction from "../models/Transaction.model.js";
import Product from "../models/Product.model.js";
import Member from "../models/Member.model.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/transactions
// @desc    Get all transactions
// @access  Private
router.get("/", async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const transactions = await Transaction.find(filter)
      .populate("memberId", "name membershipId contact")
      .populate("productId", "name author serialNo type")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/transactions/:id
// @desc    Get transaction by ID
// @access  Private
router.get("/:id", async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate("memberId", "name membershipId contact")
      .populate("productId", "name author serialNo type");

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    res.json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   POST /api/transactions/issue
// @desc    Issue a book/movie
// @access  Private
router.post("/issue", async (req, res) => {
  try {
    const { memberId, productId, issueDate, scheduledReturnDate } = req.body;

    // Validate member
    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    member.updateStatus();
    if (member.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Member membership is not active",
      });
    }

    // Validate product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (product.available <= 0) {
      return res.status(400).json({
        success: false,
        message: "Product is not available",
      });
    }

    // Validate dates
    const issue = new Date(issueDate);
    const scheduled = new Date(scheduledReturnDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (issue < today) {
      return res.status(400).json({
        success: false,
        message: "Issue date cannot be in the past",
      });
    }

    const daysDiff = Math.ceil((scheduled - issue) / (1000 * 60 * 60 * 24));
    if (daysDiff > 15) {
      return res.status(400).json({
        success: false,
        message: "Return date cannot be more than 15 days from issue date",
      });
    }

    // Create transaction
    const transaction = await Transaction.create({
      type: "issue",
      memberId,
      productId,
      issueDate: issue,
      scheduledReturnDate: scheduled,
      status: "issued",
    });

    // Update product availability
    product.available -= 1;
    await product.save();

    const populatedTransaction = await Transaction.findById(transaction._id)
      .populate("memberId", "name membershipId contact")
      .populate("productId", "name author serialNo type");

    res.status(201).json({
      success: true,
      data: populatedTransaction,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   POST /api/transactions/return
// @desc    Return a book/movie
// @access  Private
router.post("/return", async (req, res) => {
  try {
    const { transactionId, actualReturnDate, finePaid } = req.body;

    const transaction = await Transaction.findById(transactionId).populate(
      "productId"
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    if (transaction.status === "returned") {
      return res.status(400).json({
        success: false,
        message: "This item has already been returned",
      });
    }

    // Set actual return date
    transaction.actualReturnDate = new Date(actualReturnDate);

    // Calculate fine
    const fine = transaction.calculateFine();
    transaction.fine = fine;

    // If there's a fine, ensure it's paid
    if (fine > 0 && !finePaid) {
      return res.status(400).json({
        success: false,
        message: "Fine must be paid before completing the return",
        fine: fine,
      });
    }

    transaction.finePaid = fine > 0 ? true : false;
    transaction.status = "returned";

    await transaction.save();

    // Update product availability
    const product = transaction.productId;
    product.available += 1;
    await product.save();

    const populatedTransaction = await Transaction.findById(transaction._id)
      .populate("memberId", "name membershipId contact")
      .populate("productId", "name author serialNo type");

    res.json({
      success: true,
      data: populatedTransaction,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/transactions/member/:memberId
// @desc    Get transactions by member ID
// @access  Private
router.get("/member/:memberId", async (req, res) => {
  try {
    const transactions = await Transaction.find({
      memberId: req.params.memberId,
    })
      .populate("productId", "name author serialNo type")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/transactions/product/:productId
// @desc    Get transactions by product ID
// @access  Private
router.get("/product/:productId", async (req, res) => {
  try {
    const transactions = await Transaction.find({
      productId: req.params.productId,
    })
      .populate("memberId", "name membershipId contact")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
