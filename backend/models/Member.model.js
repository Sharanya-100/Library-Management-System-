import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    membershipId: {
      type: String,
      unique: true,
      // required: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    contact: {
      type: String,
      required: [true, "Contact is required"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },
    aadharNo: {
      type: String,
      required: [true, "Aadhar number is required"],
      unique: true,
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    duration: {
      type: String,
      enum: ["6 months", "1 year", "2 years"],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "expired", "cancelled"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate membership ID
memberSchema.pre("save", async function (next) {
  if (!this.membershipId) {
    const count = await mongoose.model("Member").countDocuments();
    this.membershipId = `MEM${String(count + 1).padStart(6, "0")}`;
  }
  next();
});

// Update status based on end date
memberSchema.methods.updateStatus = function () {
  if (this.status === "cancelled") return;

  const now = new Date();
  if (now > this.endDate) {
    this.status = "expired";
  } else {
    this.status = "active";
  }
};

export default mongoose.model("Member", memberSchema);
