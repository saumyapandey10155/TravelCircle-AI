const mongoose = require("mongoose");
const User = require("../models/User");

// List pending traveler verification requests
const getPendingVerifications = async (req, res) => {
  try {
    const users = await User.find({
      verificationStatus: "pending",
    })
      .select("-password -resetPasswordToken")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      message: "Pending verification requests fetched successfully",
      users,
    });
  } catch (error) {
    console.error("Get pending verifications error:", error);

    return res.status(500).json({
      message: "Could not fetch pending verification requests",
    });
  }
};

// Approve or reject a verification request
const reviewVerification = async (req, res) => {
  try {
    const { userId } = req.params;
    const { decision } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (!["verified", "rejected"].includes(decision)) {
      return res.status(400).json({
        message: "Decision must be verified or rejected",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.verificationStatus !== "pending") {
      return res.status(409).json({
        message: "This user does not have a pending verification request",
      });
    }

    user.verificationStatus = decision;
    user.verifiedAt = decision === "verified" ? new Date() : null;

    await user.save();

    return res.status(200).json({
      message:
        decision === "verified"
          ? "Traveler verified successfully"
          : "Verification request rejected",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        verificationStatus: user.verificationStatus,
        verifiedAt: user.verifiedAt,
      },
    });
  } catch (error) {
    console.error("Review verification error:", error);

    return res.status(500).json({
      message: "Could not review verification request",
    });
  }
};

module.exports = {
  getPendingVerifications,
  reviewVerification,
};
