import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plane, ArrowLeft } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const CreateTrip = () => {
    const navigate = useNavigate();
    const { token } = useAuth();

    const [formData, setFormData] = useState({
        title: "",
        destination: "",
        description: "",
        startDate: "",
        endDate: "",
        budget: "",
        travelType: "adventure",
        groupType: "mixed",
        maxMembers: 6,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (new Date(formData.endDate) < new Date(formData.startDate)) {
            setError("End date cannot be before the start date.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post(
                "/trips",
                {
                    ...formData,
                    budget: Number(formData.budget),
                    maxMembers: Number(formData.maxMembers),
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            alert(response.data.message || "Trip created successfully!");
            navigate("/my-trips");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create trip. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-10">
            <div className="mx-auto max-w-3xl">

                <button
                    onClick={() => navigate("/my-trips")}
                    className="mb-6 flex items-center gap-2 text-gray-600 hover:text-blue-600"
                >
                    <ArrowLeft size={20} />
                    Back to My Trips
                </button>

                <div className="mb-8">
                    <div className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl bg-blue-600 p-3 text-white">
                            <Plane size={25} />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Create a New Trip
                        </h1>
                    </div>

                    <p className="text-gray-600">
                        Plan your next adventure and find people to travel with.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8"
                >
                    {error && (
                        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Trip title */}
                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Trip Title *
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g. Manali Adventure Trip"
                            required
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Destination */}
                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Destination *
                        </label>
                        <input
                            type="text"
                            name="destination"
                            value={formData.destination}
                            onChange={handleChange}
                            placeholder="e.g. Manali, Himachal Pradesh"
                            required
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Trip Description
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Tell travelers about your trip..."
                            rows="4"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Dates */}
                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Start Date *
                            </label>
                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                min={new Date().toISOString().split("T")[0]}
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                End Date *
                            </label>
                            <input
                                type="date"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                min={formData.startDate || new Date().toISOString().split("T")[0]}
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>

                    {/* Budget and members */}
                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Budget per Person (₹) *
                            </label>
                            <input
                                type="number"
                                name="budget"
                                value={formData.budget}
                                onChange={handleChange}
                                placeholder="e.g. 15000"
                                min="1"
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Maximum Members *
                            </label>
                            <input
                                type="number"
                                name="maxMembers"
                                value={formData.maxMembers}
                                onChange={handleChange}
                                min="1"
                                max="100"
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>

                    {/* Travel type */}
                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Travel Type *
                        </label>
                        <select
                            name="travelType"
                            value={formData.travelType}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="adventure">Adventure</option>
                            <option value="relaxation">Relaxation</option>
                            <option value="culture">Cultural</option>
                            <option value="nature">Nature</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    {/* Group type */}
                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Group Type *
                        </label>
                        <select
                            name="groupType"
                            value={formData.groupType}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="girls-only">Girls Only</option>
                            <option value="boys-only">Boys Only</option>
                            <option value="mixed">Mixed Group</option>
                        </select>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Creating Trip..." : "Create Trip"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateTrip;