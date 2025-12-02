import express from "express";
import Product from "../models/Product.model.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/products
// @desc    Get all products
// @access  Private
router.get("/", async (req, res) => {
  try {
    const { type } = req.query;
    const filter = type ? { type } : {};

    const products = await Product.find(filter).sort({ createdAt: -1 });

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

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Private
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/products/search/availability
// @desc    Check product availability
// @access  Private
router.get("/search/availability", async (req, res) => {
  try {
    const { name, author } = req.query;

    if (!name && !author) {
      return res.status(400).json({
        success: false,
        message: "Please provide name or author to search",
      });
    }

    const query = {};
    if (name) query.name = { $regex: name, $options: "i" };
    if (author) query.author = { $regex: author, $options: "i" };

    const products = await Product.find(query);

    res.json({
      success: true,
      count: products.length,
      data: products.map((p) => ({
        _id: p._id,
        serialNo: p.serialNo,
        name: p.name,
        author: p.author,
        type: p.type,
        available: p.available,
        isAvailable: p.available > 0,
        status: p.status,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   POST /api/products
// @desc    Create new product
// @access  Private (Admin only)
router.post("/", adminOnly, async (req, res) => {
  try {
    const { name, author, type, cost, procurementDate, quantity } = req.body;

    const product = await Product.create({
      name,
      author,
      type: type || "Book",
      cost,
      procurementDate,
      quantity: quantity || 1,
    });

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Serial number already exists",
      });
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (Admin only)
router.put("/:id", adminOnly, async (req, res) => {
  try {
    const { name, author, cost, quantity, available } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (name) product.name = name;
    if (author) product.author = author;
    if (cost !== undefined) product.cost = cost;
    if (quantity !== undefined) product.quantity = quantity;
    if (available !== undefined) product.available = available;

    await product.save();

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private (Admin only)
router.delete("/:id", adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await product.deleteOne();

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
