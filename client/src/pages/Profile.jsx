import { useEffect, useState } from "react";
import api from "../services/api";

const initialForm = {
  name: "",
  age: "",
  gender: "prefer-not-to-say",
  city: "",
  budget: "",
  languages: "",
  interests: "",
};

function Profile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users/profile");
      const user = response.data.user;

      setProfile(user);
      setForm({
        name: user.name || "",
        age: user.age ?? "",
        gender: user.gender || "prefer-not-to-say",
        city: user.city || "",
        budget: user.budget ?? "",
        languages: (user.languages || []).join(", "),
        interests: (user.interests || []).join(", "),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load your profile. Please log in again if your session expired.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        name: form.name.trim(),
        gender: form.gender,
        city: form.city.trim(),
        budget: Number(form.budget) || 0,
        languages: form.languages
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        interests: form.interests
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      if (form.age !== "") {
        payload.age = Number(form.age);
      }

      const response = await api.put("/users/profile", payload);
      const user = response.data.user;

      setProfile(user);
      setForm((previous) => ({
        ...previous,
        age: user.age ?? "",
      }));
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Please choose an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("profileImage", file);

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.put("/users/profile/image", formData);

      setProfile(response.data.user);
      setMessage("Profile photo updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not upload your profile photo.",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleVerificationRequest = async () => {
    setRequesting(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post("/users/verification/request");

      setProfile(response.data.user);

      setMessage(
        response.data.message || "Verification request submitted successfully!",
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not submit verification request.",
      );
    } finally {
      setRequesting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-600">
        Loading your profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="mt-3 text-red-600">{error}</p>
        <button
          type="button"
          onClick={loadProfile}
          className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
        >
          Try again
        </button>
      </main>
    );
  }

  const verificationStatus = profile.verificationStatus || "unverified";

  const statusDetails = {
    unverified: {
      label: "Not verified",
      style: "bg-gray-100 text-gray-700",
      description: "Your traveler identity has not been verified yet.",
    },
    pending: {
      label: "Verification pending",
      style: "bg-amber-100 text-amber-800",
      description: "Your verification is awaiting review.",
    },
    verified: {
      label: "Verified traveler",
      style: "bg-green-100 text-green-800",
      description: "Your verification has been approved.",
    },
    rejected: {
      label: "Verification not approved",
      style: "bg-red-100 text-red-800",
      description: "Your verification was not approved.",
    },
  };

  const status = statusDetails[verificationStatus] || statusDetails.unverified;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            TravelCircle AI
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            My Traveler Profile
          </h1>
          <p className="mt-2 text-gray-600">
            Manage your details and your traveler verification status.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700"
          >
            {error}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-green-800"
          >
            {message}
          </div>
        )}

        <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-3xl font-bold text-indigo-700">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt={`${profile.name}'s profile`}
                  className="h-full w-full object-cover"
                />
              ) : (
                (profile.name || "T").charAt(0).toUpperCase()
              )}
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h2 className="text-xl font-bold text-gray-900">
                {profile.name}
              </h2>
              <p className="mt-1 break-all text-sm text-gray-600">
                {profile.email}
              </p>
              <div className="mt-3">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${status.style}`}
                >
                  {verificationStatus === "verified" ? "✓ " : ""}
                  {status.label}
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-600">{status.description}</p>

              {(verificationStatus === "unverified" ||
                verificationStatus === "rejected") && (
                <button
                  type="button"
                  onClick={handleVerificationRequest}
                  disabled={requesting || saving || uploading}
                  className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {requesting
                    ? "Submitting..."
                    : verificationStatus === "rejected"
                      ? "Request Verification Again"
                      : "Request Verification"}
                </button>
              )}
              {profile.verifiedAt && verificationStatus === "verified" && (
                <p className="mt-1 text-xs text-gray-500">
                  Verified on{" "}
                  {new Date(profile.verifiedAt).toLocaleDateString()}
                </p>
              )}
            </div>

            <label className="cursor-pointer rounded-lg border border-indigo-200 px-4 py-2 text-center text-sm font-semibold text-indigo-700 hover:bg-indigo-50">
              {uploading ? "Uploading..." : "Change photo"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={handleImageUpload}
              />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            Personal information
          </h2>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={80}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Email
                </label>
                <input
                  id="email"
                  value={profile.email || ""}
                  readOnly
                  className="w-full rounded-lg border border-gray-200 bg-gray-100 px-3 py-2.5 text-gray-600"
                />
              </div>

              <div>
                <label
                  htmlFor="age"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Age
                </label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="18"
                  max="100"
                  value={form.age}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="gender"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Gender
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="prefer-not-to-say">Prefer not to say</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="city"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  maxLength={100}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="budget"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Travel budget (₹)
                </label>
                <input
                  id="budget"
                  name="budget"
                  type="number"
                  min="0"
                  value={form.budget}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="languages"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Languages
                </label>
                <input
                  id="languages"
                  name="languages"
                  value={form.languages}
                  onChange={handleChange}
                  placeholder="Hindi, English"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Separate languages with commas.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="interests"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Travel interests
                </label>
                <input
                  id="interests"
                  name="interests"
                  value={form.interests}
                  onChange={handleChange}
                  placeholder="Hiking, Photography, Adventure"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Separate interests with commas.
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <button
                type="submit"
                disabled={saving || uploading}
                className="w-full rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

export default Profile;
