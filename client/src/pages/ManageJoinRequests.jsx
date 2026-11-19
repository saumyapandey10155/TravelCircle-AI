import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Check, X, ArrowLeft, Users } from "lucide-react";
import API from "../services/api";

function ManageJoinRequests() {
  const { id } = useParams();

  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("travelcircle_token");

        const response = await API.get(`/trips/${id}/join-requests`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setRequests(response.data.requests || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load join requests.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [id]);

  const handleRequest = async (requestId, action) => {
    try {
      setProcessingId(requestId);
      setError("");
      setMessage("");

      const token = localStorage.getItem("travelcircle_token");

      await API.put(
        `/trips/join-requests/${requestId}/${action}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setRequests((previousRequests) =>
        previousRequests.map((request) =>
          request._id === requestId
            ? {
                ...request,
                status: action === "accept" ? "accepted" : "rejected",
              }
            : request,
        ),
      );

      setMessage(
        action === "accept"
          ? "Join request accepted successfully!"
          : "Join request rejected successfully!",
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to process this request.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-gray-600">Loading join requests...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/my-trips"
          className="mb-6 inline-flex items-center gap-2 text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft size={18} />
          Back to My Trips
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Users size={26} />
            </div>

            <h1 className="text-3xl font-bold text-gray-900">
              Manage Join Requests
            </h1>
          </div>

          <p className="text-gray-600">
            Review travelers who want to join your trip.
          </p>
        </div>

        {message && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {requests.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <Users size={42} className="mx-auto mb-4 text-gray-400" />

            <h2 className="text-xl font-semibold text-gray-800">
              No join requests yet
            </h2>

            <p className="mt-2 text-gray-500">
              New requests for this trip will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {requests.map((request) => (
              <div
                key={request._id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    {request.requester?.profileImage ? (
                      <img
                        src={request.requester.profileImage}
                        alt={request.requester.name}
                        className="h-14 w-14 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600">
                        {request.requester?.name?.charAt(0)?.toUpperCase() ||
                          "U"}
                      </div>
                    )}

                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        {request.requester?.name || "Unknown traveler"}
                      </h2>

                      <p className="text-sm text-gray-500">
                        {request.requester?.email || "No email available"}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {request.requester?.city || "City not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-3 sm:items-end">
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-medium ${
                        request.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : request.status === "accepted"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {request.status}
                    </span>

                    {request.status === "pending" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleRequest(request._id, "accept")}
                          disabled={processingId === request._id}
                          className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Check size={17} />
                          {processingId === request._id
                            ? "Processing..."
                            : "Accept"}
                        </button>

                        <button
                          onClick={() => handleRequest(request._id, "reject")}
                          disabled={processingId === request._id}
                          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <X size={17} />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageJoinRequests;
