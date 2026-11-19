const mongoose = require("mongoose");

const joinRequestSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId, // Trip ID
      ref: "Trip",
      required: true,
    },

    requester: {
      type: mongoose.Schema.Types.ObjectId, // User ID of the person requesting to join
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

joinRequestSchema.index(
  {
    trip: 1,
    requester: 1,
  },
  {
    unique: true,
  },
);

module.exports = mongoose.model("JoinRequest", joinRequestSchema);
