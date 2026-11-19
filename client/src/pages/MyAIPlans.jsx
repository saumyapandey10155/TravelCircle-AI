import { useEffect, useState } from "react";
import {
  Sparkles,
  MapPin,
  CalendarDays,
  Wallet,
  Clock,
  Eye,
  Trash2,
  RefreshCw,
  Plane,
  Utensils,
  ShieldCheck,
  Backpack,
  Map,
  X,
} from "lucide-react";
import API from "../services/api";

function MyAIPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loadingPlanId, setLoadingPlanId] = useState(null);
  const [deletingPlanId, setDeletingPlanId] = useState(null);

  const getToken = () => localStorage.getItem("travelcircle_token");

  const fetchPlans = async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        setError("Please log in to view your saved AI plans.");
        return;
      }

      const response = await API.get("/ai/my-plans", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setPlans(response.data.plans || []);
    } catch (err) {
      console.error("Fetch AI plans error:", err.response?.data || err.message);

      setError(
        err.response?.data?.message ||
          "Unable to load your saved plans. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleViewPlan = async (planId) => {
    setLoadingPlanId(planId);
    setError("");

    try {
      const token = localStorage.getItem("travelcircle_token");

      if (!token) {
        setError("Your session has expired. Please log in again.");
        return;
      }

      const response = await API.get(`/ai/my-plans/${planId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Cache-Control": "no-cache",
        },
        params: {
          _t: Date.now(),
        },
        timeout: 20000,
      });

      if (!response.data?.plan) {
        throw new Error("The server did not return the saved itinerary.");
      }

      console.log("Saved plan API response:", response.data);
      console.log("Plan details:", response.data?.plan);

      setSelectedPlan(response.data.plan);
    } catch (err) {
      console.error(
        "View saved AI plan error:",
        err.response?.data || err.message,
      );

      if (err.code === "ECONNABORTED") {
        setError("The request timed out. Check that your backend is running.");
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to open the saved itinerary.",
        );
      }
    } finally {
      setLoadingPlanId(null);
    }
  };

  const handleDeletePlan = async (planId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this saved itinerary?",
    );

    if (!confirmed) return;

    setDeletingPlanId(planId);
    setError("");

    try {
      const token = getToken();

      await API.delete(`/ai/my-plans/${planId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setPlans((previousPlans) =>
        previousPlans.filter((plan) => plan._id !== planId),
      );

      if (selectedPlan?._id === planId) {
        setSelectedPlan(null);
      }
    } catch (err) {
      console.error("Delete AI plan error:", err.response?.data || err.message);

      setError(
        err.response?.data?.message ||
          "Unable to delete this itinerary. Please try again.",
      );
    } finally {
      setDeletingPlanId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const formatTravelType = (type) => {
    if (!type) return "Not specified";

    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const itinerary = selectedPlan?.plan;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 inline-flex rounded-2xl bg-blue-100 p-3">
            <Sparkles className="h-8 w-8 text-blue-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            My AI Plans
          </h1>

          <p className="mt-2 text-gray-600">
            All your saved travel itineraries, together in one place.
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-20">
            <RefreshCw className="mb-4 h-8 w-8 animate-spin text-blue-600" />
            <p className="text-gray-600">Loading your saved plans...</p>
          </div>
        ) : plans.length === 0 ? (
          /* Empty state */
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
              <Plane className="h-8 w-8 text-blue-600" />
            </div>

            <h2 className="text-xl font-semibold text-gray-900">
              No saved AI plans yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-gray-600">
              Create your first personalized itinerary with TravelCircle AI.
              Your saved plans will appear here.
            </p>

            <a
              href="/ai-planner"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              <Sparkles className="h-5 w-5" />
              Create an AI Plan
            </a>
          </div>
        ) : (
          /* Saved plans */
          <>
            <div className="mb-5 flex items-center justify-between gap-3">
              <p className="font-medium text-gray-700">
                {plans.length} saved {plans.length === 1 ? "plan" : "plans"}
              </p>

              <button
                type="button"
                onClick={fetchPlans}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan._id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
                        {formatTravelType(plan.travelType)}
                      </span>

                      <MapPin className="h-5 w-5" />
                    </div>

                    <h2 className="text-2xl font-bold">{plan.destination}</h2>

                    <p className="mt-1 text-sm text-blue-100">
                      {plan.numberOfDays || "—"} days of exploration
                    </p>
                  </div>

                  <div className="space-y-4 p-5">
                    <div className="flex items-start gap-3 text-sm text-gray-700">
                      <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                      <div>
                        <p className="font-medium">Travel dates</p>
                        <p className="mt-1 text-gray-500">
                          {formatDate(plan.startDate)} –{" "}
                          {formatDate(plan.endDate)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-gray-700">
                      <Wallet className="h-5 w-5 shrink-0 text-blue-600" />
                      <div>
                        <p className="font-medium">Budget per person</p>
                        <p className="mt-1 text-gray-500">
                          ₹{Number(plan.budget || 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-gray-700">
                      <Clock className="h-5 w-5 shrink-0 text-blue-600" />
                      <div>
                        <p className="font-medium">Saved on</p>
                        <p className="mt-1 text-gray-500">
                          {formatDate(plan.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 border-t border-gray-100 pt-4">
                      <button
                        type="button"
                        onClick={() => handleViewPlan(plan._id)}
                        disabled={loadingPlanId === plan._id}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Eye className="h-4 w-4" />
                        {loadingPlanId === plan._id
                          ? "Loading..."
                          : "View Plan"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePlan(plan._id)}
                        disabled={deletingPlanId === plan._id}
                        title="Delete saved plan"
                        className="flex items-center justify-center rounded-xl border border-red-200 px-3 py-3 text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Saved itinerary details */}
        {selectedPlan && (
          <div className="mt-10 rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-700">
                  <Sparkles className="h-4 w-4" />
                  YOUR SAVED ITINERARY
                </p>

                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedPlan.destination}
                </h2>

                <p className="mt-2 text-gray-600">
                  {itinerary?.summary || "Your personalized travel plan"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label="Close itinerary"
                className="rounded-lg p-2 text-gray-600 hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!itinerary ? (
              <p className="text-gray-600">
                The saved itinerary details could not be found.
              </p>
            ) : (
              <div className="space-y-6">
                {/* Day-by-day itinerary */}
                <section>
                  <h3 className="mb-4 text-xl font-bold text-gray-900">
                    Daily Itinerary
                  </h3>

                  <div className="space-y-4">
                    {(itinerary.days || []).map((day, index) => (
                      <div
                        key={`${day.day || index}-${day.title || "day"}`}
                        className="rounded-xl border border-gray-200 bg-white p-5"
                      >
                        <h4 className="mb-4 text-lg font-bold text-gray-900">
                          Day {day.day || index + 1}: {day.title}
                        </h4>

                        <div className="space-y-3 text-sm leading-6 text-gray-700">
                          <p>
                            <strong>🌅 Morning:</strong> {day.morning}
                          </p>
                          <p>
                            <strong>☀️ Afternoon:</strong> {day.afternoon}
                          </p>
                          <p>
                            <strong>🌙 Evening:</strong> {day.evening}
                          </p>
                          <p>
                            <strong>📍 Places:</strong>{" "}
                            {(day.places || []).join(", ") || "Not specified"}
                          </p>
                          <p>
                            <strong>🎯 Activities:</strong>{" "}
                            {(day.activities || []).join(", ") ||
                              "Not specified"}
                          </p>
                          <p>
                            <strong>🍜 Food:</strong>{" "}
                            {(day.food || []).join(", ") || "Not specified"}
                          </p>
                          <p>
                            <strong>💰 Estimated cost:</strong> ₹
                            {Number(day.estimatedCost || 0).toLocaleString(
                              "en-IN",
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Recommendations */}
                <div className="grid gap-5 md:grid-cols-2">
                  <InfoSection
                    title="Recommended Places"
                    icon={<Map className="h-5 w-5" />}
                    items={itinerary.recommendedPlaces}
                  />

                  <InfoSection
                    title="Must-Try Food"
                    icon={<Utensils className="h-5 w-5" />}
                    items={itinerary.mustTryFood}
                  />

                  <InfoSection
                    title="Packing List"
                    icon={<Backpack className="h-5 w-5" />}
                    items={itinerary.packingList}
                  />

                  <InfoSection
                    title="Travel Tips"
                    icon={<Plane className="h-5 w-5" />}
                    items={itinerary.travelTips}
                  />

                  <InfoSection
                    title="Safety Tips"
                    icon={<ShieldCheck className="h-5 w-5" />}
                    items={itinerary.safetyTips}
                  />
                </div>

                {/* Budget breakdown */}
                {itinerary.budgetBreakdown && (
                  <section className="rounded-xl border border-gray-200 bg-white p-5">
                    <h3 className="mb-4 text-lg font-bold text-gray-900">
                      Budget Breakdown
                    </h3>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ["Transport", itinerary.budgetBreakdown.transport],
                        [
                          "Accommodation",
                          itinerary.budgetBreakdown.accommodation,
                        ],
                        ["Food", itinerary.budgetBreakdown.food],
                        ["Activities", itinerary.budgetBreakdown.activities],
                        [
                          "Emergency Buffer",
                          itinerary.budgetBreakdown.emergencyBuffer,
                        ],
                        ["Total", itinerary.budgetBreakdown.total],
                      ].map(([label, amount]) => (
                        <div key={label} className="rounded-lg bg-gray-50 p-3">
                          <p className="text-sm text-gray-500">{label}</p>
                          <p className="mt-1 font-semibold text-gray-900">
                            ₹{Number(amount || 0).toLocaleString("en-IN")}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoSection({ title, icon, items = [] }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-900">
        <span className="text-blue-600">{icon}</span>
        {title}
      </h3>

      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={`${index}-${item}`}
              className="flex gap-2 text-sm leading-6 text-gray-700"
            >
              <span className="text-blue-600">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500">No recommendations available.</p>
      )}
    </section>
  );
}

export default MyAIPlans;
