import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true,
      // required: true,
    },
    type: {
      type: String,
      enum: ["issue", "return"],
      required: true,
    },
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    issueDate: {
      type: Date,
      required: true,
    },
    scheduledReturnDate: {
      type: Date,
      required: true,
    },
    actualReturnDate: {
      type: Date,
    },
    fine: {
      type: Number,
      default: 0,
      min: 0,
    },
    finePaid: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["issued", "returned", "overdue"],
      default: "issued",
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate transaction ID
transactionSchema.pre("save", async function (next) {
  if (!this.transactionId) {
    const count = await mongoose.model("Transaction").countDocuments();
    this.transactionId = `TXN${String(count + 1).padStart(8, "0")}`;
  }
  next();
});

// Calculate fine (₹10 per day after scheduled return date)
transactionSchema.methods.calculateFine = function () {
  if (!this.actualReturnDate || !this.scheduledReturnDate) return 0;

  const scheduled = new Date(this.scheduledReturnDate);
  const actual = new Date(this.actualReturnDate);

  if (actual <= scheduled) return 0;

  const diffTime = Math.abs(actual - scheduled);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays * 10; // ₹10 per day
};

export default mongoose.model("Transaction", transactionSchema);
