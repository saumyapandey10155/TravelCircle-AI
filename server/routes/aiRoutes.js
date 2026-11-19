const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");

const {
  testGemini,
  generateTripPlan,
  getMyAITripPlans,
  getSingleAITripPlan,
  deleteAITripPlan,
} = require("../controllers/aiController");

const router = express.Router();

router.get("/test", testGemini);

router.post("/trip-plan", authMiddleware, generateTripPlan);

router.get("/my-plans", authMiddleware, getMyAITripPlans);

router.get("/my-plans/:id", authMiddleware, getSingleAITripPlan);

router.delete("/my-plans/:id", authMiddleware, deleteAITripPlan);

module.exports = router;
