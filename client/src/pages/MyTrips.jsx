import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Plane,
  Plus,
  Loader2,
  AlertCircle,
  Trash2,
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function MyTrips() {
  const [deletingTripId, setDeletingTripId] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const { user, token, loading: authLoading } = useAuth();

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get the ID whether it is an object or a string.
  const getId = (value) => {
    if (!value) return "";

    if (typeof value === "object") {
      return String(value._id || value.id || "");
    }

    return String(value);
  };

  const userId = getId(user?._id || user?.id || user?.userId);

  // Fetch trips after authentication is checked.
  useEffect(() => {
    const fetchTrips = async () => {
      if (authLoading) return;

      if (!token) {
        setTrips([]);
        setError("Please log in to view your trips.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/trips?_=${Date.now()}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        });

        const tripData = response.data.trips || response.data;

        setTrips(Array.isArray(tripData) ? tripData : []);
      } catch (err) {
        console.error("Error fetching trips:", err);

        setError(err.response?.data?.message || "Unable to load your trips.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [token, authLoading]);

  // Trips created by the logged-in user.
  // Check whether a person is the logged-in user.
  const isCurrentUser = (person) => {
    if (!person || !user) return false;

    const personId = getId(person._id || person.id || person);

    const personEmail =
      typeof person === "object" ? person.email?.trim().toLowerCase() : "";

    const userEmail = user.email?.trim().toLowerCase();

    return (
      (userId && personId === userId) ||
      (userEmail && personEmail === userEmail)
    );
  };

  // Trips created by the logged-in user.
  const createdTrips = trips.filter((trip) => isCurrentUser(trip.creator));

  // Trips joined by the user, excluding their own trips.
  const joinedTrips = trips.filter(
    (trip) =>
      trip.members?.some((member) => isCurrentUser(member)) &&
      !isCurrentUser(trip.creator),
  );

  console.log(
    "Trip creator details:",
    trips.map((trip) => ({
      title: trip.title,
      creatorId: getId(trip.creator),
      creatorEmail: trip.creator?.email,
      isMyTrip: isCurrentUser(trip.creator),
    })),
  );

  console.log("Created trips:", createdTrips);
  console.log("Joined trips:", joinedTrips);

  // Format trip dates.
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleDeleteTrip = async (tripId, tripTitle) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${tripTitle}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingTripId(tripId);
      setDeleteError("");

      await API.delete(`/trips/${tripId}`);

      // Remove deleted trip from the screen
      setTrips((prevTrips) => prevTrips.filter((trip) => trip._id !== tripId));
    } catch (err) {
      console.error("Error deleting trip:", err);

      setDeleteError(
        err.response?.data?.message || "Unable to delete this trip.",
      );
    } finally {
      setDeletingTripId("");
    }
  };

  const TripCard = ({ trip, showManageButton = false }) => (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-blue-300 via-sky-200 to-emerald-200">
        {/* Fallback icon stays behind the image */}
        <MapPin size={48} className="text-white" />

        {/* Show destination image from MongoDB */}
        {trip.coverImage && (
          <img
            src={trip.coverImage}
            alt={`${trip.destination} destination`}
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => e.currentTarget.remove()}
          />
        )}
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{trip.title}</h3>

            <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
              <MapPin size={15} />
              {trip.destination}
            </p>
          </div>

          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
            {trip.groupType?.replace("-", " ")}
          </span>
        </div>

        <p className="mt-4 line-clamp-2 text-sm text-gray-500">
          {trip.description ||
            "Explore this destination with fellow travelers."}
        </p>

        <div className="mt-5 space-y-3 border-t border-gray-100 pt-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <CalendarDays size={17} className="text-blue-600" />
            <span>
              {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Wallet size={17} className="text-blue-600" />
            <span>Budget: ₹{Number(trip.budget).toLocaleString("en-IN")}</span>
          </div>

          <div className="flex items-center gap-2">
            <Users size={17} className="text-blue-600" />
            <span>
              {trip.members?.length || 0} / {trip.maxMembers} members
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            to={`/trips/${trip._id}`}
            className="rounded-xl bg-blue-600 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
          >
            View Details
          </Link>

          {showManageButton && (
            <>
              <Link
                to={`/trips/${trip._id}/requests`}
                className="rounded-xl border border-blue-200 py-3 text-center font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Manage Join Requests
              </Link>

              <button
                type="button"
                onClick={() => handleDeleteTrip(trip._id, trip.title)}
                disabled={deletingTripId === trip._id}
                className="flex items-center justify-center gap-2 rounded-xl border border-red-200 py-3 font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={18} />
                {deletingTripId === trip._id ? "Deleting..." : "Delete Trip"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  // Show loading while fetching trips.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 size={40} className="mx-auto animate-spin text-blue-600" />
          <p className="mt-4 text-gray-600">Loading your trips...</p>
        </div>
      </div>
    );
  }

  // Show an error if fetching failed.
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
          <AlertCircle size={40} className="mx-auto text-red-500" />
          <h2 className="mt-4 text-xl font-bold">Unable to load trips</h2>
          <p className="mt-2 text-gray-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-10 md:px-12">
      {deleteError && (
        <div className="mx-auto mb-5 max-w-7xl rounded-xl bg-red-50 p-4 text-sm font-medium text-red-600">
          {deleteError}
        </div>
      )}

      <div className="mx-auto max-w-7xl">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
              My Trips
            </h1>
            <p className="mt-2 text-gray-500">
              Manage your adventures and travel plans.
            </p>
          </div>

          <Link
            to="/create-trip"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={20} />
            Create New Trip
          </Link>
        </div>

        {/* Trips created by the user */}
        <section className="mt-12">
          <div className="mb-6 flex items-center gap-3">
            <Plane className="text-blue-600" size={25} />
            <h2 className="text-2xl font-bold text-gray-900">Created by Me</h2>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
              {createdTrips.length}
            </span>
          </div>

          {createdTrips.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
              <p className="font-semibold text-gray-800">
                You haven't created any trips yet.
              </p>
              <Link
                to="/create-trip"
                className="mt-4 inline-block font-semibold text-blue-600 hover:text-blue-800"
              >
                Create your first trip
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {createdTrips.map((trip) => (
                <TripCard key={trip._id} trip={trip} showManageButton />
              ))}
            </div>
          )}
        </section>

        {/* Trips joined by the user */}
        <section className="mt-14">
          <div className="mb-6 flex items-center gap-3">
            <Users className="text-blue-600" size={25} />
            <h2 className="text-2xl font-bold text-gray-900">Joined Trips</h2>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
              {joinedTrips.length}
            </span>
          </div>

          {joinedTrips.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
              <p className="font-semibold text-gray-800">
                You haven't joined any trips yet.
              </p>
              <Link
                to="/explore"
                className="mt-4 inline-block font-semibold text-blue-600 hover:text-blue-800"
              >
                Explore available trips
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {joinedTrips.map((trip) => (
                <TripCard key={trip._id} trip={trip} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default MyTrips;
