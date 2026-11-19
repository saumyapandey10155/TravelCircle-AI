const bcrypt = require("bcryptjs");
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

// GET USER PROFILE

const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      message: "Server error while fetching profile",
    });
  }
};

// ==========================
// UPDATE USER PROFILE
// ==========================

const updateProfile = async (req, res) => {
  try {
    // Get user ID from JWT
    const userId = req.user.userId;

    // Get allowed fields from request body
    const {
      name,
      languages,
      interests,
      age,
      gender,
      city,
      budget,
      travelHistory,
      profileImage,
    } = req.body;

    // Find user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Update only fields that were provided
    if (name !== undefined) {
      user.name = name;
    }

    if (languages !== undefined) {
      user.languages = languages;
    }

    if (interests !== undefined) {
      user.interests = interests;
    }

    if (age !== undefined) {
      user.age = age;
    }

    if (gender !== undefined) {
      user.gender = gender;
    }

    if (city !== undefined) {
      user.city = city;
    }

    if (budget !== undefined) {
      user.budget = budget;
    }

    if (travelHistory !== undefined) {
      user.travelHistory = travelHistory;
    }

    if (profileImage !== undefined) {
      user.profileImage = profileImage;
    }

    // Save updated user
    await user.save();

    // Remove password before sending response
    const userResponse = user.toObject();
    delete userResponse.password;

    // Send updated profile
    res.status(200).json({
      message: "Profile updated successfully",
      user: userResponse,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      message: "Server error while updating profile",
    });
  }
};

// ==========================
// CHANGE PASSWORD
// ==========================

const changePassword = async (req, res) => {
  try {
    // Get user ID from JWT
    const userId = req.user.userId;

    // Get passwords from request body
    const { currentPassword, newPassword } = req.body;

    // Check if both passwords were provided
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required",
      });
    }

    // Check minimum password length
    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long",
      });
    }

    // Find user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Compare current password with stored hash
    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    // Reject if current password is incorrect
    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Current password is incorrect",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;

    // Save user
    await user.save();

    // Send success response
    res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);

    res.status(500).json({
      message: "Server error while changing password",
    });
  }
};

// ==========================
// UPLOAD PROFILE IMAGE
// ==========================

const uploadProfileImage = async (req, res) => {
  try {
    // Check if an image was uploaded
    if (!req.file) {
      return res.status(400).json({
        message: "Profile image is required",
      });
    }

    // Convert image buffer to base64
    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

    // Upload image to Cloudinary
    const result = await cloudinary.uploader.upload(base64Image, {
      folder: "travelcircle/profile-images",
    });

    // Get logged-in user's ID
    const userId = req.user.userId;

    // Find user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Save Cloudinary URL
    user.profileImage = result.secure_url;

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();

    delete userResponse.password;

    // Send response
    res.status(200).json({
      message: "Profile image uploaded successfully",
      user: userResponse,
    });
  } catch (error) {
    console.error("Profile image upload error:", error);

    res.status(500).json({
      message: "Server error while uploading profile image",
    });
  }
};


const requestVerification = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.verificationStatus === "verified") {
      return res.status(400).json({
        message: "Your account is already verified",
      });
    }

    if (user.verificationStatus === "pending") {
      return res.status(400).json({
        message: "Your verification request is already pending",
      });
    }

    user.verificationStatus = "pending";
    user.verifiedAt = null;

    await user.save();

    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(200).json({
      message: "Verification request submitted successfully",
      user: userResponse,
    });
  } catch (error) {
    console.error("Request verification error:", error);

    return res.status(500).json({
      message: "Server error while submitting verification request",
    });
  }
};


module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  uploadProfileImage,
  requestVerification,
};
