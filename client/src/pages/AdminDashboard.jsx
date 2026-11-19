
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState("");

  const loadRequests = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/admin/verifications");
      const users = response.data.users;

      setRequests(Array.isArray(users) ? users : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load verification requests. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleReview = async (userId, decision) => {
    const action = decision === "verified" ? "approve" : "reject";

    if (
      decision === "rejected" &&
      !window.confirm(
        "Are you sure you want to reject this traveler's verification request?"
      )
    ) {
      return;
    }

    try {
      setProcessingId(userId);
      setError("");
      setSuccessMessage("");

      const response = await api.patch(
        `/admin/verifications/${userId}`,
        { decision }
      );

      setSuccessMessage(
        response.data.message ||
          `Verification request ${action}d successfully.`
      );

      setRequests((currentRequests) =>
        currentRequests.filter((user) => user._id !== userId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Could not ${action} this verification request. Please try again.`
      );
    } finally {
      setProcessingId("");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
              TravelCircle AI
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-slate-600">
              Review traveler account verification requests.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/profile"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              My Profile
            </Link>

            <button
              type="button"
              onClick={() => loadRequests(true)}
              disabled={loading || refreshing || Boolean(processingId)}
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing ? "Refreshing..." : "Refresh requests"}
            </button>
          </div>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Pending requests
            </p>

            <p className="mt-2 text-3xl font-bold text-amber-600">
              {requests.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Dashboard status
            </p>

            <p
              className={`mt-2 text-lg font-bold ${
                loading
                  ? "text-slate-500"
                  : error
                    ? "text-red-600"
                    : "text-emerald-600"
              }`}
            >
              {loading ? "Loading..." : error ? "Needs attention" : "Connected"}
            </p>
          </div>
        </section>

        {successMessage && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700"
          >
            {successMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p className="font-semibold">Something went wrong</p>
            <p className="mt-1">{error}</p>

            <button
              type="button"
              onClick={() => loadRequests()}
              className="mt-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
            <h2 className="text-lg font-bold text-slate-900">
              Verification requests
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Accounts currently waiting for review.
            </p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-600">
              Loading verification requests...
            </div>
          ) : requests.length === 0 && !error ? (
            <div className="p-10 text-center">
              <div className="text-4xl">🎉</div>

              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                All caught up!
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                There are no pending verification requests right now.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {requests.map((user) => (
                <article
                  key={user._id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={`${user.name || "Traveler"}'s profile`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      (user.name || "T").charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-base font-bold text-slate-900">
                      {user.name || "Name not provided"}
                    </h3>

                    <p className="mt-1 break-all text-sm text-slate-600">
                      {user.email || "Email not provided"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-600">
                      {user.age != null && <span>Age: {user.age}</span>}

                      {user.city && (
                        <span className="rounded-md bg-slate-100 px-2 py-1">
                          📍 {user.city}
                        </span>
                      )}

                      {user.gender && (
                        <span className="rounded-md bg-slate-100 px-2 py-1">
                          {user.gender}
                        </span>
                      )}
                    </div>

                    {Array.isArray(user.languages) &&
                      user.languages.length > 0 && (
                        <p className="mt-2 text-sm text-slate-600">
                          <span className="font-medium">Languages:</span>{" "}
                          {user.languages.join(", ")}
                        </p>
                      )}

                    {Array.isArray(user.interests) &&
                      user.interests.length > 0 && (
                        <p className="mt-1 text-sm text-slate-600">
                          <span className="font-medium">Interests:</span>{" "}
                          {user.interests.join(", ")}
                        </p>
                      )}
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                    <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                      Pending review
                    </span>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleReview(user._id, "verified")}
                        disabled={Boolean(processingId)}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {processingId === user._id
                          ? "Processing..."
                          : "✓ Approve"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReview(user._id, "rejected")}
                        disabled={Boolean(processingId)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {processingId === user._id
                          ? "Processing..."
                          : "✕ Reject"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="mt-5 text-sm text-slate-500">
          Review account information carefully before making a verification
          decision.
        </p>
      </div>
    </main>
  );
}

export default AdminDashboard;
