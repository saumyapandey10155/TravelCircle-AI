import { useState } from "react";
import API from "../services/api";

import {
  Sparkles,
  MapPin,
  CalendarDays,
  Wallet,
  Users,
  Plane,
  MessageSquare,
} from "lucide-react";

function AIPlanner() {
  const [formData, setFormData] = useState({
    destination: "",
    startDate: "",
    endDate: "",
    budget: "",
    travelers: "1",
    travelType: "adventure",
    preferences: "",
  });

  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      alert("End date cannot be before start date.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("travelcircle_token");

      if (!token) {
        alert("Please log in again to generate your itinerary.");
        return;
      }

      const response = await API.post(
        "/ai/trip-plan",
        {
          destination: formData.destination,
          startDate: formData.startDate,
          endDate: formData.endDate,
          budget: Number(formData.budget),
          travelType: formData.travelType,
          groupType: "mixed",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setGeneratedPlan(response.data);

      console.log("Generated AI itinerary:", response.data);
    } catch (error) {
      console.error(
        "AI itinerary error:",
        error.response?.data || error.message,
      );

      alert(
        error.response?.data?.message ||
          "Failed to generate your itinerary. Check the server console.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "text-sm font-semibold text-gray-700";

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        {/* Heading */}
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="rounded-2xl bg-blue-100 p-4">
              <Sparkles className="h-10 w-10 text-blue-600" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            AI Trip Planner
          </h1>

          <p className="mt-3 text-gray-600">
            Plan your next adventure with the power of AI.
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3">
              <Plane className="h-6 w-6 text-blue-600" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Create Your Travel Plan
              </h2>
              <p className="text-sm text-gray-500">
                Tell us about your dream trip.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Destination */}
            <div>
              <label htmlFor="destination" className={labelClass}>
                <MapPin className="mr-1 inline h-4 w-4 text-blue-600" />
                Destination
              </label>

              <input
                id="destination"
                type="text"
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                placeholder="e.g. Manali, Himachal Pradesh"
                className={inputClass}
                required
              />
            </div>

            {/* Travel Dates */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="startDate" className={labelClass}>
                  <CalendarDays className="mr-1 inline h-4 w-4 text-blue-600" />
                  Start Date
                </label>

                <input
                  id="startDate"
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="endDate" className={labelClass}>
                  <CalendarDays className="mr-1 inline h-4 w-4 text-blue-600" />
                  End Date
                </label>

                <input
                  id="endDate"
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  min={
                    formData.startDate || new Date().toISOString().split("T")[0]
                  }
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Budget and Travelers */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="budget" className={labelClass}>
                  <Wallet className="mr-1 inline h-4 w-4 text-blue-600" />
                  Total Budget (₹)
                </label>

                <input
                  id="budget"
                  type="number"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  placeholder="e.g. 15000"
                  min="1"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="travelers" className={labelClass}>
                  <Users className="mr-1 inline h-4 w-4 text-blue-600" />
                  Number of Travelers
                </label>

                <select
                  id="travelers"
                  name="travelers"
                  value={formData.travelers}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                    <option key={number} value={number}>
                      {number} {number === 1 ? "Traveler" : "Travelers"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Travel Style */}
            <div>
              <label htmlFor="travelType" className={labelClass}>
                <Plane className="mr-1 inline h-4 w-4 text-blue-600" />
                Travel Style
              </label>

              <select
                id="travelType"
                name="travelType"
                value={formData.travelType}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="adventure">Adventure</option>
                <option value="relaxation">Relaxation</option>
                <option value="cultural">Cultural</option>
                <option value="nature">Nature</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Additional Preferences */}
            <div>
              <label htmlFor="preferences" className={labelClass}>
                <MessageSquare className="mr-1 inline h-4 w-4 text-blue-600" />
                Additional Preferences
              </label>

              <textarea
                id="preferences"
                name="preferences"
                value={formData.preferences}
                onChange={handleChange}
                placeholder="e.g. I love trekking, local food, and peaceful places..."
                rows={4}
                className={inputClass}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Sparkles className="h-5 w-5" />
              {loading
                ? "Generating your itinerary..."
                : "Generate AI Itinerary"}
            </button>
          </form>

          {generatedPlan && (
            <div className="mt-8 space-y-6 rounded-2xl border border-blue-200 bg-blue-50 p-6">
              {/* Trip Summary */}
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  🌍 Your Trip to {generatedPlan.tripDetails.destination}
                </h2>

                <p className="mt-3 text-gray-700">
                  {generatedPlan.tripPlan.summary}
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-white p-4">
                    <p className="text-sm text-gray-500">Duration</p>
                    <p className="mt-1 font-bold">
                      {generatedPlan.tripDetails.numberOfDays} days
                    </p>
                  </div>

                  <div className="rounded-xl bg-white p-4">
                    <p className="text-sm text-gray-500">Total Budget</p>
                    <p className="mt-1 font-bold">
                      ₹
                      {Number(generatedPlan.tripDetails.budget).toLocaleString(
                        "en-IN",
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white p-4">
                    <p className="text-sm text-gray-500">Travel Style</p>
                    <p className="mt-1 font-bold capitalize">
                      {generatedPlan.tripDetails.travelType}
                    </p>
                  </div>
                </div>
              </div>

              {/* Daily Itinerary */}
              <section>
                <h3 className="text-xl font-bold text-gray-900">
                  📅 Daily Itinerary
                </h3>

                <div className="mt-4 space-y-4">
                  {generatedPlan.tripPlan.days.map((day) => (
                    <div
                      key={day.day}
                      className="rounded-xl border border-gray-200 bg-white p-5"
                    >
                      <h4 className="text-lg font-bold">
                        Day {day.day}: {day.title}
                      </h4>

                      <p className="mt-3">
                        🌅 <strong>Morning:</strong> {day.morning}
                      </p>

                      <p className="mt-2">
                        ☀️ <strong>Afternoon:</strong> {day.afternoon}
                      </p>

                      <p className="mt-2">
                        🌙 <strong>Evening:</strong> {day.evening}
                      </p>

                      <p className="mt-3">
                        📍 <strong>Places:</strong>{" "}
                        {(day.places || []).join(", ")}
                      </p>

                      <p className="mt-2">
                        🎯 <strong>Activities:</strong>{" "}
                        {(day.activities || []).join(", ")}
                      </p>

                      <p className="mt-2">
                        🍜 <strong>Food:</strong> {(day.food || []).join(", ")}
                      </p>

                      <p className="mt-2 font-semibold text-blue-700">
                        💰 Estimated cost: ₹
                        {Number(day.estimatedCost || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Recommended Places */}
              <section className="rounded-xl bg-white p-5">
                <h3 className="text-xl font-bold">📍 Recommended Places</h3>
                <ul className="mt-3 list-inside list-disc space-y-2">
                  {(generatedPlan.tripPlan.recommendedPlaces || []).map(
                    (place, index) => (
                      <li key={index}>{place}</li>
                    ),
                  )}
                </ul>
              </section>

              {/* Must-Try Food */}
              <section className="rounded-xl bg-white p-5">
                <h3 className="text-xl font-bold">🍜 Must-Try Food</h3>
                <ul className="mt-3 list-inside list-disc space-y-2">
                  {(generatedPlan.tripPlan.mustTryFood || []).map(
                    (food, index) => (
                      <li key={index}>{food}</li>
                    ),
                  )}
                </ul>
              </section>

              {/* Packing List */}
              <section className="rounded-xl bg-white p-5">
                <h3 className="text-xl font-bold">🎒 Packing Checklist</h3>
                <ul className="mt-3 space-y-2">
                  {(generatedPlan.tripPlan.packingList || []).map(
                    (item, index) => (
                      <li key={index}>☐ {item}</li>
                    ),
                  )}
                </ul>
              </section>

              {/* Travel Tips */}
              <section className="rounded-xl bg-white p-5">
                <h3 className="text-xl font-bold">💡 Travel Tips</h3>
                <ul className="mt-3 list-inside list-disc space-y-2">
                  {(generatedPlan.tripPlan.travelTips || []).map(
                    (tip, index) => (
                      <li key={index}>{tip}</li>
                    ),
                  )}
                </ul>
              </section>

              {/* Safety Tips */}
              <section className="rounded-xl border border-amber-200 bg-white p-5">
                <h3 className="text-xl font-bold">🛡️ Safety Tips</h3>
                <ul className="mt-3 list-inside list-disc space-y-2">
                  {(generatedPlan.tripPlan.safetyTips || []).map(
                    (tip, index) => (
                      <li key={index}>{tip}</li>
                    ),
                  )}
                </ul>
              </section>

              {/* Budget Breakdown */}
              <section className="rounded-xl bg-white p-5">
                <h3 className="text-xl font-bold">💰 Budget Breakdown</h3>

                <div className="mt-4 space-y-3">
                  {[
                    ["Transport", "transport"],
                    ["Accommodation", "accommodation"],
                    ["Food", "food"],
                    ["Activities", "activities"],
                    ["Emergency Buffer", "emergencyBuffer"],
                    ["Estimated Total", "total"],
                  ].map(([label, key]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-4 border-b border-gray-100 pb-2"
                    >
                      <span className="text-gray-700">{label}</span>
                      <span className="font-semibold">
                        ₹
                        {Number(
                          generatedPlan.tripPlan.budgetBreakdown?.[key] || 0,
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <p className="text-sm text-gray-500">
                Note: AI-generated costs and recommendations are estimates.
                Verify prices, opening hours, transport details, and local
                safety guidance before travelling.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AIPlanner;
