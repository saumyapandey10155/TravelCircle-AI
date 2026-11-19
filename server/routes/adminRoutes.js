const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  getPendingVerifications,
  reviewVerification,
} = require("../controllers/adminController");

const router = express.Router();

// Both endpoints require authentication AND an admin role.
router.get(
  "/verifications",
  authMiddleware,
  adminMiddleware,
  getPendingVerifications
);

router.patch(
  "/verifications/:userId",
  authMiddleware,
  adminMiddleware,
  reviewVerification
);

module.exports = router;
