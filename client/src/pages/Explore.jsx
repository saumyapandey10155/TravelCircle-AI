import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, CalendarDays, Users, Wallet, Plane } from "lucide-react";

import API from "../services/api";

function Explore() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/trips");

        const tripData = response.data.trips || response.data;

        setTrips(Array.isArray(tripData) ? tripData : []);
      } catch (err) {
        console.error("Error fetching trips:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load trips. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <section className="bg-blue-600 px-6 py-14 text-white md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            <Plane size={32} />
            <h1 className="text-3xl font-bold md:text-4xl">Explore Trips</h1>
          </div>

          <p className="mt-4 max-w-2xl text-blue-100">
            Discover new destinations, meet fellow travelers, and find your next
            adventure.
          </p>
        </div>
      </section>

      {/* Trips Section */}
      <section className="px-6 py-12 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              Available Trips
            </h2>

            <p className="mt-2 text-gray-500">
              Find a trip that matches your interests.
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="py-16 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>

              <p className="mt-4 text-gray-500">
                Finding amazing trips for you...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="font-medium text-red-600">{error}</p>

              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && trips.length === 0 && (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
              <Plane size={48} className="mx-auto text-blue-500" />

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                No trips available yet
              </h3>

              <p className="mt-2 text-gray-500">
                Be the first to create a trip and find your travel companions!
              </p>

              <Link
                to="/create-trip"
                className="mt-6 inline-block rounded-full bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Create a Trip
              </Link>
            </div>
          )}

          {/* Trip Cards */}
          {!loading && !error && trips.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip) => (
                <div
                  key={trip._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-blue-300 via-sky-200 to-emerald-200">
                    <MapPin size={48} className="text-white" />

                    {trip.coverImage && (
                      <img
                        src={trip.coverImage}
                        alt={`${trip.destination} destination`}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {trip.title}
                        </h3>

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
                        "Join this adventure and explore a new destination."}
                    </p>

                    <div className="mt-5 space-y-3 border-t border-gray-100 pt-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={17} className="text-blue-600" />
                        <span>
                          {formatDate(trip.startDate)}
                          {" - "}
                          {formatDate(trip.endDate)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Wallet size={17} className="text-blue-600" />
                        <span>
                          Budget: ₹{Number(trip.budget).toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Users size={17} className="text-blue-600" />
                        <span>
                          {trip.members?.length || 0}
                          {" / "}
                          {trip.maxMembers} members
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/trips/${trip._id}`}
                      className="mt-6 block rounded-xl bg-blue-600 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Explore;
