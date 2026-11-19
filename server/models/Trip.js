const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    destination: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    coverImage: {
      type: String,
      default: "",
    },

    coverImageAttribution: {
      type: String,
      default: "",
    },

    coverImageLicense: {
      type: String,
      default: "",
    },

    coverImageSourceUrl: {
      type: String,
      default: "",
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    budget: {
      type: Number,
      required: true,
      min: 0,
    },

    travelType: {
      type: String,
      enum: [
        "adventure",
        "relaxation",
        "culture",
        "nature",
        "spiritual",
        "business",
        "other",
      ],
      default: "other",
    },

    groupType: {
      type: String,
      enum: ["girls-only", "boys-only", "mixed"],
      required: true,
    },

    maxMembers: {
      type: Number,
      required: true,
      min: 1,
    },

    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Trip", tripSchema);
