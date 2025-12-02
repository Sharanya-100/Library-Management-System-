import express from "express";
import Product from "../models/Product.model.js";
import Member from "../models/Member.model.js";
import Transaction from "../models/Transaction.model.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/reports/books
// @desc    Get master list of books
// @access  Private
router.get("/books", async (req, res) => {
  try {
    const books = await Product.find({ type: "Book" }).sort({ name: 1 });

    res.json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/reports/movies
// @desc    Get master list of movies
// @access  Private
router.get("/movies", async (req, res) => {
  try {
    const movies = await Product.find({ type: "Movie" }).sort({ name: 1 });

    res.json({
      success: true,
      count: movies.length,
      data: movies,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/reports/active-memberships
// @desc    Get all active memberships
// @access  Private
router.get("/active-memberships", async (req, res) => {
  try {
    const members = await Member.find().sort({ name: 1 });

    // Update and filter active memberships
    const activeMembers = members.filter((member) => {
      member.updateStatus();
      return member.status === "active";
    });

    res.json({
      success: true,
      count: activeMembers.length,
      data: activeMembers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/reports/active-issues
// @desc    Get all currently issued books/movies
// @access  Private
router.get("/active-issues", async (req, res) => {
  try {
    const activeIssues = await Transaction.find({ status: "issued" })
      .populate("memberId", "name membershipId contact")
      .populate("productId", "name author serialNo type")
      .sort({ issueDate: -1 });

    res.json({
      success: true,
      count: activeIssues.length,
      data: activeIssues,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/reports/overdue-returns
// @desc    Get all overdue returns
// @access  Private
router.get("/overdue-returns", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueTransactions = await Transaction.find({
      status: "issued",
      scheduledReturnDate: { $lt: today },
    })
      .populate("memberId", "name membershipId contact")
      .populate("productId", "name author serialNo type")
      .sort({ scheduledReturnDate: 1 });

    // Calculate potential fines
    const overdueWithFines = overdueTransactions.map((transaction) => {
      const scheduled = new Date(transaction.scheduledReturnDate);
      const diffTime = Math.abs(today - scheduled);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const potentialFine = diffDays * 10;

      return {
        ...transaction.toObject(),
        daysOverdue: diffDays,
        potentialFine,
      };
    });

    res.json({
      success: true,
      count: overdueWithFines.length,
      data: overdueWithFines,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/reports/all-products
// @desc    Get all products (books and movies)
// @access  Private
router.get("/all-products", async (req, res) => {
  try {
    const products = await Product.find().sort({ type: 1, name: 1 });

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/reports/all-members
// @desc    Get all members
// @access  Private
router.get("/all-members", async (req, res) => {
  try {
    const members = await Member.find().sort({ name: 1 });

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

// @route   GET /api/reports/statistics
// @desc    Get dashboard statistics
// @access  Private
router.get("/statistics", async (req, res) => {
  try {
    const totalBooks = await Product.countDocuments({ type: "Book" });
    const totalMovies = await Product.countDocuments({ type: "Movie" });
    const totalMembers = await Member.countDocuments();
    const activeIssues = await Transaction.countDocuments({ status: "issued" });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdueCount = await Transaction.countDocuments({
      status: "issued",
      scheduledReturnDate: { $lt: today },
    });

    const members = await Member.find();
    const activeMembers = members.filter((member) => {
      member.updateStatus();
      return member.status === "active";
    }).length;

    res.json({
      success: true,
      data: {
        totalBooks,
        totalMovies,
        totalProducts: totalBooks + totalMovies,
        totalMembers,
        activeMembers,
        activeIssues,
        overdueReturns: overdueCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
