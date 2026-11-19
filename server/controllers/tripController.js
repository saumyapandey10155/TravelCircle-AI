const Trip = require("../models/Trip");

const getDestinationImage = async (destination) => {
  try {
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: `filetype:bitmap "${destination}"`,
      gsrnamespace: "6",
      gsrlimit: "10",
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiurlwidth: "1000",
      format: "json",
    });

    const response = await fetch(
      `https://commons.wikimedia.org/w/api.php?${params}`,
      {
        headers: {
          "User-Agent": "TravelCircleAI/1.0",
        },
      },
    );

    if (!response.ok) {
      throw new Error("Wikimedia image search failed");
    }

    const data = await response.json();

    const pages = Object.values(data.query?.pages || {});

    for (const page of pages) {
      const imageInfo = page.imageinfo?.[0];

      if (!imageInfo?.thumburl) {
        continue;
      }

      const metadata = imageInfo.extmetadata || {};

      const cleanText = (value = "") => value.replace(/<[^>]*>/g, "").trim();

      return {
        coverImage: imageInfo.thumburl,

        coverImageAttribution: cleanText(
          metadata.Artist?.value || "Unknown photographer",
        ),

        coverImageLicense: cleanText(
          metadata.LicenseShortName?.value || "See source page",
        ),

        coverImageSourceUrl: imageInfo.descriptionurl || "",
      };
    }

    return null;
  } catch (error) {
    console.error("Destination image search error:", error.message);
    return null;
  }
};

const createTrip = async (req, res) => {
  try {
    const {
      title,
      destination,
      description,
      startDate,
      endDate,
      budget,
      travelType,
      groupType,
      maxMembers,
    } = req.body;

    if (
      !title ||
      !destination ||
      !startDate ||
      !endDate ||
      budget === undefined ||
      !groupType ||
      maxMembers === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required trip details",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        message: "Invalid start or end date",
      });
    }

    if (end < start) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    if (Number(budget) < 0) {
      return res.status(400).json({
        message: "Budget cannot be negative",
      });
    }

    if (Number(maxMembers) < 1) {
      return res.status(400).json({
        message: "Maximum members must be at least 1",
      });
    }

    // Automatically find a destination image
    const imageData = await getDestinationImage(destination);

    const trip = await Trip.create({
      title,
      destination,
      description,
      startDate: start,
      endDate: end,
      budget: Number(budget),
      travelType,
      groupType,
      maxMembers: Number(maxMembers),

      // Save destination image and attribution
      coverImage: imageData?.coverImage || "",
      coverImageAttribution: imageData?.coverImageAttribution || "",
      coverImageLicense: imageData?.coverImageLicense || "",
      coverImageSourceUrl: imageData?.coverImageSourceUrl || "",

      creator: req.user.userId,
      members: [req.user.userId],
    });

    res.status(201).json({
      message: "Trip created successfully",
      trip,
    });
  } catch (error) {
    console.error("Create trip error:", error);

    res.status(500).json({
      message: "Server error while creating trip",
    });
  }
};

const getAllTrips = async (req, res) => {
  try {
    const trips = await Trip.find()
      .populate("creator", "name email profileImage")
      .populate("members", "name email profileImage")
      .sort({ createdAt: -1 });

    // Prevent the browser from using an old cached response.
    res.set("Cache-Control", "no-store, no-cache, must-revalidate");

    res.status(200).json({
      message: "Trips fetched successfully",
      count: trips.length,
      trips,
    });
  } catch (error) {
    console.error("Get all trips error:", error);

    res.status(500).json({
      message: "Server error while fetching trips",
    });
  }
};

const getTripById = async (req, res) => {
  try {
    const { id } = req.params;

    const trip = await Trip.findById(id)
      .populate("creator", "name email profileImage")
      .populate("members", "name email profileImage");

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    res.status(200).json({
      message: "Trip fetched successfully",
      trip,
    });
  } catch (error) {
    console.error("Get trip by ID error:", error);

    res.status(500).json({
      message: "Server error while fetching trip",
    });
  }
};

const updateTrip = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      destination,
      description,
      startDate,
      endDate,
      budget,
      travelType,
      groupType,
      maxMembers,
      status,
    } = req.body;

    const trip = await Trip.findById(id);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (trip.creator.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Only the trip creator can update this trip",
      });
    }

    if (title !== undefined) {
      trip.title = title;
    }

    if (destination !== undefined) {
      trip.destination = destination;
    }

    if (description !== undefined) {
      trip.description = description;
    }

    if (startDate !== undefined) {
      trip.startDate = new Date(startDate);
    }

    if (endDate !== undefined) {
      trip.endDate = new Date(endDate);
    }

    if (budget !== undefined) {
      if (Number(budget) < 0) {
        return res.status(400).json({
          message: "Budget cannot be negative",
        });
      }

      trip.budget = Number(budget);
    }

    if (travelType !== undefined) {
      trip.travelType = travelType;
    }

    if (groupType !== undefined) {
      trip.groupType = groupType;
    }

    if (maxMembers !== undefined) {
      if (Number(maxMembers) < 1) {
        return res.status(400).json({
          message: "Maximum members must be at least 1",
        });
      }

      if (Number(maxMembers) < trip.members.length) {
        return res.status(400).json({
          message: "Maximum members cannot be less than current members",
        });
      }

      trip.maxMembers = Number(maxMembers);
    }

    if (status !== undefined) {
      trip.status = status;
    }

    if (trip.endDate < trip.startDate) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    await trip.save();

    await trip.populate("creator", "name email profileImage");
    await trip.populate("members", "name email profileImage");

    res.status(200).json({
      message: "Trip updated successfully",
      trip,
    });
  } catch (error) {
    console.error("Update trip error:", error);

    res.status(500).json({
      message: "Server error while updating trip",
    });
  }
};

const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;

    const trip = await Trip.findById(id);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found",
      });
    }

    if (trip.creator.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Only the trip creator can delete this trip",
      });
    }

    await Trip.findByIdAndDelete(id);

    res.status(200).json({
      message: "Trip deleted successfully",
    });
  } catch (error) {
    console.error("Delete trip error:", error);

    res.status(500).json({
      message: "Server error while deleting trip",
    });
  }
};
module.exports = {
  createTrip,
  getAllTrips,
  getTripById,
  updateTrip,
  deleteTrip,
};
