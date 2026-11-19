const express = require("express");
const mongoose = require("mongoose");
const Message = require("../models/Message");
const Trip = require("../models/Trip");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Check whether the logged-in user belongs to this trip
const checkTripMembership = async (req, res, next) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.userId || req.user.id || req.user._id;

    if (!mongoose.isValidObjectId(tripId)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const isCreator =
      String(trip.creator) === String(userId) ||
      String(trip.createdBy) === String(userId);

    const isMember = (trip.members || []).some(
      (member) => String(member._id || member) === String(userId),
    );

    if (!isCreator && !isMember) {
      return res.status(403).json({
        message: "Only trip members can access this chat",
      });
    }

    req.trip = trip;
    next();
  } catch (error) {
    console.error("Trip membership error:", error);
    res.status(500).json({ message: "Failed to verify trip membership" });
  }
};

router.get(
  "/:tripId/messages",
  authMiddleware,
  checkTripMembership,
  async (req, res) => {
    try {
      const messages = await Message.find({ trip: req.trip._id })
        .populate("sender", "name username profileImage profilePhoto")
        .sort({ createdAt: 1 })
        .limit(200);

      res.json(messages);
    } catch (error) {
      console.error("Load messages error:", error);
      res.status(500).json({ message: "Failed to load messages" });
    }
  },
);

// POST /api/chat/:tripId/messages
router.post(
  "/:tripId/messages",
  authMiddleware,
  checkTripMembership,
  async (req, res) => {
    try {
      const text =
        typeof req.body.text === "string" ? req.body.text.trim() : "";

      if (!text) {
        return res.status(400).json({
          message: "Message cannot be empty",
        });
      }

      if (text.length > 2000) {
        return res.status(400).json({
          message: "Message cannot exceed 2000 characters",
        });
      }

      const userId = req.user.userId || req.user.id || req.user._id;

      const message = await Message.create({
        trip: req.trip._id,
        sender: userId,
        text,
      });

      const populatedMessage = await Message.findById(message._id).populate(
        "sender",
        "name username profileImage profilePhoto",
      );

      // Broadcast the saved message to this trip's room
      const io = req.app.get("io");

      if (io) {
        io.to(`trip:${req.trip._id}`).emit("chat:message", populatedMessage);
      }

      return res.status(201).json(populatedMessage);
    } catch (error) {
      console.error("Send message error:", error);

      return res.status(500).json({
        message: "Failed to send message",
      });
    }
  },
);

module.exports = router;
