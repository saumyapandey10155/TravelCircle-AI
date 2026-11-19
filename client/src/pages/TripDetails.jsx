import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Plane,
  ArrowLeft,
  User,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";

import API from "../services/api";

import { useAuth } from "../context/AuthContext";

import SplitExpenses from "../components/SplitExpenses";

function TripDetails() {
  const { id: tripId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [trip, setTrip] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  const [requestSent, setRequestSent] = useState(false);

  useEffect(() => {
    const fetchTripDetails = async () => {
      try {
        setLoading(true);

        setError("");

        const response = await API.get(`/trips/${tripId}`);

        const tripData = response.data.trip || response.data;
        setTrip(tripData);
      } catch (err) {
        console.error("Error fetching trip:", err);
        setError(err.response?.data?.message || "Unable to load trip details.");
      } finally {
        setLoading(false);
      }
    };

    fetchTripDetails();
  }, [tripId]);

  const formatDate = (date) => {
    if (!date) {
      return "Date not available";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getId = (value) => {
    if (!value) return "";

    return typeof value === "object" ? value._id : value;
  };

  const currentUserId = user?._id || user?.id || user?.userId;

  const isCreator =
    Boolean(trip && currentUserId) &&
    getId(trip.creator) === getId(currentUserId);

  const isMember =
    Boolean(trip && currentUserId) &&
    trip.members?.some((member) => getId(member) === getId(currentUserId));

  const memberCount = trip?.members?.length || 0;

  console.log("Trip:", trip);
  console.log("Logged-in user:", user);
  console.log("Is creator:", isCreator);
  console.log("Is member:", isMember);
  console.log("Trip creator ID:", getId(trip?.creator));
  console.log("Trip member IDs:", trip?.members?.map(getId));
  console.log("Current user ID:", getId(user?._id || user?.id));

  const availableSpots = Math.max(0, (trip?.maxMembers || 0) - memberCount);

  const isFull = availableSpots === 0;

  const handleJoinRequest = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (joining) {
      return;
    }

    try {
      setJoining(true);

      const token = localStorage.getItem("travelcircle_token");

      const response = await API.post(
        `/trips/${tripId}/join`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setRequestSent(true);

      console.log("Join request response:", response.data);
    } catch (err) {
      console.error("Join request failed:", err);

      setError(err.response?.data?.message || "Unable to send join request.");
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 size={40} className="mx-auto animate-spin text-blue-600" />

          <p className="mt-4 text-gray-600">Loading trip details...</p>
        </div>
      </div>
    );
  }

  if (error && !trip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
          <AlertCircle size={40} className="mx-auto text-red-500" />

          <h2 className="mt-4 text-xl font-bold">Unable to load trip</h2>

          <p className="mt-2 text-gray-600">{error}</p>

          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            <ArrowLeft size={18} />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-2xl font-bold">Trip not found</h2>

        <Link to="/explore" className="mt-4 inline-block text-blue-600">
          Back to Explore
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-10 md:px-12">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/explore"
          className="mb-6 inline-flex items-center gap-2 font-medium text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Explore
        </Link>

        <div className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-blue-300 via-sky-200 to-emerald-200 md:h-96">
          <Plane size={64} className="text-white drop-shadow-lg" />

          {trip.coverImage && (
            <img
              src={trip.coverImage}
              alt={`${trip.destination} destination`}
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
        </div>

        {trip.coverImage && (
          <div className="border-b border-gray-100 px-6 py-2 text-xs text-gray-500 md:px-10">
            Photo credit: {trip.coverImageAttribution || "Wikimedia Commons"}
            {" · "}
            {trip.coverImageLicense || "See source"}
            {trip.coverImageSourceUrl && (
              <>
                {" · "}
                <a
                  href={trip.coverImageSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  View original
                </a>
              </>
            )}
          </div>
        )}

        <div className="p-6 md:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-blue-600">
                <MapPin size={17} />
                {trip.destination}
              </p>

              <h1 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                {trip.title}
              </h1>
            </div>

            <span className="w-fit rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold capitalize text-blue-700">
              {trip.groupType?.replace("-", " ")}
            </span>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-bold">About this trip</h2>

            <p className="mt-3 leading-7 text-gray-600">
              {trip.description || "No description provided."}
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl bg-blue-50 p-5">
              <CalendarDays size={24} className="text-blue-600" />

              <p className="mt-3 text-sm text-gray-500">Travel Dates</p>

              <p className="mt-1 font-semibold text-gray-900">
                {formatDate(trip.startDate)}
              </p>

              <p className="text-sm text-gray-600">
                to {formatDate(trip.endDate)}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-5">
              <Wallet size={24} className="text-blue-600" />

              <p className="mt-3 text-sm text-gray-500">
                Budget per traveler
              </p>

              <p className="mt-1 text-xl font-bold text-gray-900">
                ₹{Number(trip.budget).toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-5">
              <Plane size={24} className="text-blue-600" />

              <p className="mt-3 text-sm text-gray-500">Travel Type</p>

              <p className="mt-1 font-semibold capitalize text-gray-900">
                {trip.travelType || "Not specified"}
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-8 border-t border-gray-100 pt-8 md:grid-cols-2">
            <div>
              <h2 className="text-xl font-bold">Travel Group</h2>

              <div className="mt-5 flex items-center gap-3">
                <div className="rounded-full bg-blue-100 p-3 text-blue-600">
                  <Users size={22} />
                </div>

                <div>
                  <p className="font-semibold">
                    {memberCount} / {trip.maxMembers} members
                  </p>

                  <p className="text-sm text-gray-500">
                    {availableSpots} spots available
                  </p>
                </div>
              </div>

              {/* Creator */}
              <div className="mt-6 flex items-center gap-3">
                <div className="rounded-full bg-gray-100 p-3 text-gray-600">
                  <User size={22} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">Trip created by</p>

                  <p className="font-semibold">
                    {typeof trip.creator === "object"
                      ? trip.creator?.name || "Trip organizer"
                      : "Trip organizer"}
                  </p>
                </div>
              </div>
            </div>

            {(isCreator || isMember) && (
              <div className="mb-6 rounded-2xl border border-indigo-100 bg-indigo-50 p-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Your Trip Chat 💬
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  Connect with your travel group and plan your adventure
                  together.
                </p>

                <button
                  onClick={() => navigate(`/trips/${tripId}/chat`)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
                >
                  Open Group Chat 💬
                </button>
              </div>
            )}

            {(isCreator || isMember) && (
              <SplitExpenses tripId={tripId} trip={trip} />
            )}

            {/* Join request card */}
            <div className="rounded-2xl border border-gray-200 p-6">
              <h2 className="text-xl font-bold">Join this trip</h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Interested in joining this adventure? Send a request to the
                trip creator.
              </p>

              {/* Success message */}
              {requestSent && (
                <div className="mt-5 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  <CheckCircle size={20} />
                  Join request sent successfully!
                </div>
              )}

              {/* Error message */}
              {error && (
                <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <button
                onClick={handleJoinRequest}
                disabled={
                  joining || requestSent || isCreator || isMember || isFull
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {joining ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Sending Request...
                  </>
                ) : requestSent ? (
                  "Request Sent"
                ) : isCreator ? (
                  "You Created This Trip"
                ) : isMember ? (
                  "Already a Member"
                ) : isFull ? (
                  "Trip Is Full"
                ) : (
                  "Request to Join"
                )}
              </button>

              {!isAuthenticated && (
                <p className="mt-3 text-center text-xs text-gray-500">
                  You need to log in to request to join.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TripDetails;
