import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    serialNo: {
      type: String,
      unique: true,
      // required: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    author: {
      type: String,
      required: [true, "Author/Director is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["Book", "Movie"],
      required: true,
      default: "Book",
    },
    cost: {
      type: Number,
      required: [true, "Cost is required"],
      min: 0,
    },
    procurementDate: {
      type: Date,
      required: [true, "Procurement date is required"],
    },
    quantity: {
      type: Number,
      default: 1,
      min: 0,
    },
    available: {
      type: Number,
      default: 1,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Available", "Issued", "Out of Stock"],
      default: "Available",
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate serial number
productSchema.pre("save", async function (next) {
  if (!this.serialNo) {
    const count = await mongoose.model("Product").countDocuments();
    const prefix = this.type === "Book" ? "BK" : "MV";
    this.serialNo = `${prefix}${String(count + 1).padStart(6, "0")}`;
  }

  // Set available equal to quantity on creation
  if (this.isNew) {
    this.available = this.quantity;
  }

  // Update status based on availability
  if (this.available === 0) {
    this.status = "Out of Stock";
  } else if (this.available < this.quantity) {
    this.status = "Issued";
  } else {
    this.status = "Available";
  }

  next();
});

export default mongoose.model("Product", productSchema);
