
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000";

function Profile({ onBack, onLogout }) {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await axios.get(`${API}/api/users/me`, {
          withCredentials: true
        });

        setUser(response.data.user);
        setName(response.data.user.name);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const updateProfile = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await axios.put(
        `${API}/api/users/me/profile`,
        { name },
        { withCredentials: true }
      );

      setUser(response.data.user);
      setName(response.data.user.name);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Profile update failed");
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await axios.put(
        `${API}/api/users/me/password`,
        { currentPassword, newPassword },
        { withCredentials: true }
      );

      setMessage(response.data.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err.response?.data?.message || "Password change failed");
    }
  };

  if (loading) {
    return <p className="p-6">Loading profile...</p>;
  }

  if (!user) {
    return (
      <div className="p-6">
        <p className="text-red-600">{error}</p>
        <button onClick={onBack} className="mt-4 rounded bg-gray-700 px-4 py-2 text-white">
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-3xl">

        <button
          onClick={onBack}
          className="mb-5 rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Back to Dashboard
        </button>

        <h1 className="mb-6 text-3xl font-bold text-gray-800">
          Profile & Settings
        </h1>

        {message && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        <div className="mb-6 rounded-xl bg-white p-6 shadow">
          <h2 className="mb-5 text-xl font-bold">Account Information</h2>

          <div className="mb-4">
            <p className="text-sm text-gray-500">Name</p>
            <p className="font-semibold">{user.name}</p>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-semibold">{user.email}</p>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-500">Role</p>
            <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-indigo-700">
              {user.role}
            </span>
          </div>

          <div>
            <p className="text-sm text-gray-500">Account Status</p>
            <p className={user.isActive ? "font-semibold text-green-600" : "font-semibold text-red-600"}>
              {user.isActive ? "Active" : "Inactive"}
            </p>
          </div>
        </div>

        <form
          onSubmit={updateProfile}
          className="mb-6 rounded-xl bg-white p-6 shadow"
        >
          <h2 className="mb-5 text-xl font-bold">Edit Profile</h2>

          <label className="mb-2 block text-sm font-medium">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={60}
            className="mb-5 w-full rounded-lg border p-3"
          />

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2 text-white"
          >
            Save Profile
          </button>
        </form>

        <form
          onSubmit={changePassword}
          className="rounded-xl bg-white p-6 shadow"
        >
          <h2 className="mb-5 text-xl font-bold">Change Password</h2>

          <label className="mb-2 block text-sm font-medium">
            Current Password
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="mb-4 w-full rounded-lg border p-3"
          />

          <label className="mb-2 block text-sm font-medium">
            New Password
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={8}
            className="mb-5 w-full rounded-lg border p-3"
          />

          <button
            type="submit"
            className="rounded-lg bg-purple-600 px-5 py-2 text-white"
          >
            Change Password
          </button>
        </form>

        <button
          onClick={onLogout}
          className="mt-6 rounded-lg bg-red-600 px-5 py-3 text-white"
        >
          Logout
        </button>

      </div>
    </div>
  );
}

export default Profile;
