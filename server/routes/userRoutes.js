const express = require("express");

const {
    getProfile,
    updateProfile,
    changePassword,
    uploadProfileImage,
    requestVerification,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();


// Get logged-in user's profile
router.get("/profile", authMiddleware, getProfile);

// Update logged-in user's profile
router.put("/profile", authMiddleware, updateProfile);

// Change password
router.put("/change-password", authMiddleware, changePassword);

// Upload profile image
router.put(
    "/profile/image",
    authMiddleware,
    upload.single("profileImage"),
    uploadProfileImage
);

// Request traveler verification
router.post(
  "/verification/request",
  authMiddleware,
  requestVerification
);


module.exports = router;