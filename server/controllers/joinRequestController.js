const JoinRequest = require("../models/JoinRequest");
const Trip = require("../models/Trip");
const User = require("../models/User");

const sendJoinRequest = async (req, res) => {
    try {
        const { id } = req.params;

        const userId = req.user.userId;

        
        const trip = await Trip.findById(id);

        if (!trip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

       
        if (trip.creator.toString() === userId) {
            return res.status(400).json({
                message: "You are already the creator of this trip"
            });
        }

       
        const alreadyMember = trip.members.some(
            (memberId) => memberId.toString() === userId
        );

        if (alreadyMember) {
            return res.status(400).json({
                message: "You are already a member of this trip"
            });
        }

       
        if (trip.members.length >= trip.maxMembers) {
            return res.status(400).json({
                message: "This trip is already full"
            });
        }

        
        if (
            trip.groupType === "girls-only" &&
            user.gender !== "female"
        ) {
            return res.status(403).json({
                message: "This trip is only for female travelers"
            });
        }

        if (
            trip.groupType === "boys-only" &&
            user.gender !== "male"
        ) {
            return res.status(403).json({
                message: "This trip is only for male travelers"
            });
        }

        
        const existingRequest = await JoinRequest.findOne({
            trip: id,
            requester: userId
        });

        if (existingRequest) {
            return res.status(400).json({
                message: `You already have a ${existingRequest.status} request for this trip`
            });
        }

        const joinRequest = await JoinRequest.create({
            trip: id,
            requester: userId,
            status: "pending"
        });

        await joinRequest.populate(
            "requester",
            "name email profileImage gender city"
        );

        await joinRequest.populate(
            "trip",
            "title destination startDate endDate groupType"
        );

        res.status(201).json({
            message: "Join request sent successfully",
            joinRequest
        });

    } catch (error) {
        console.error("Send join request error:", error);

        res.status(500).json({
            message: "Server error while sending join request"
        });
    }
};

const getTripJoinRequests = async (req, res) => {
    try {
        const { id } = req.params;

        const userId = req.user.userId;

        const trip = await Trip.findById(id);

        if (!trip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        // Only the trip creator can view join requests
        if (trip.creator.toString() !== userId) {
            return res.status(403).json({
                message: "Only the trip creator can view join requests"
            });
        }

        const requests = await JoinRequest.find({
            trip: id
        })
            .populate(
                "requester",
                "name email profileImage gender city"
            )
            .sort({
                createdAt: -1
            });

        res.status(200).json({
            message: "Join requests fetched successfully",
            requests
        });

    } catch (error) {
        console.error("Get join requests error:", error);

        res.status(500).json({
            message: "Server error while fetching join requests"
        });
    }
}

const acceptJoinRequest = async (req, res) => {
    try {
        const { requestId } = req.params;

        const userId = req.user.userId;

        const joinRequest = await JoinRequest.findById(requestId);

        if (!joinRequest) {
            return res.status(404).json({
                message: "Join request not found"
            });
        }

        const trip = await Trip.findById(joinRequest.trip);

        if (!trip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        if (trip.creator.toString() !== userId) {
            return res.status(403).json({
                message: "Only the trip creator can accept join requests"
            });
        }

    
        if (joinRequest.status !== "pending") {
            return res.status(400).json({
                message: `This request has already been ${joinRequest.status}`
            });
        }

        if (trip.members.length >= trip.maxMembers) {
            return res.status(400).json({
                message: "This trip is already full"
            });
        }

        const alreadyMember = trip.members.some(
            (memberId) =>
                memberId.toString() ===
                joinRequest.requester.toString()
        );

        if (alreadyMember) {
            return res.status(400).json({
                message: "User is already a member of this trip"
            });
        }

        trip.members.push(joinRequest.requester);

        await trip.save();

        joinRequest.status = "accepted";

        await joinRequest.save();

        await joinRequest.populate(
            "requester",
            "name email profileImage gender city"
        );

        await joinRequest.populate(
            "trip",
            "title destination startDate endDate groupType"
        );

        res.status(200).json({
            message: "Join request accepted successfully",
            joinRequest
        });

    } catch (error) {
        console.error("Accept join request error:", error);

        res.status(500).json({
            message: "Server error while accepting join request"
        });
    }
};

const rejectJoinRequest = async (req, res) => {
    try {
        const { requestId } = req.params;

        const userId = req.user.userId;
        const joinRequest = await JoinRequest.findById(requestId);

        if (!joinRequest) {
            return res.status(404).json({
                message: "Join request not found"
            });
        }

        const trip = await Trip.findById(joinRequest.trip);

        if (!trip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        if (trip.creator.toString() !== userId) {
            return res.status(403).json({
                message: "Only the trip creator can reject join requests"
            });
        }

        if (joinRequest.status !== "pending") {
            return res.status(400).json({
                message: `This request has already been ${joinRequest.status}`
            });
        }

        joinRequest.status = "rejected";

        await joinRequest.save();
        
        await joinRequest.populate(
            "requester",
            "name email profileImage gender city"
        );

        await joinRequest.populate(
            "trip",
            "title destination startDate endDate groupType"
        );

        res.status(200).json({
            message: "Join request rejected successfully",
            joinRequest
        });

    } catch (error) {
        console.error("Reject join request error:", error);

        res.status(500).json({
            message: "Server error while rejecting join request"
        });
    }
};

module.exports = {
    sendJoinRequest,
    getTripJoinRequests,
    acceptJoinRequest,
    rejectJoinRequest
};