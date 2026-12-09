
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

function UserManagement({ onBack }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/users",
        { withCredentials: true }
      );

      setUsers(response.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load users"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const userTimer = window.setTimeout(fetchUsers, 0);

    return () => window.clearTimeout(userTimer);
  }, [fetchUsers]);

  const updateRole = async (userId, role) => {
    try {
      await axios.put(
        `http://localhost:5000/api/users/${userId}/role`,
        { role },
        { withCredentials: true }
      );

      fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update role"
      );
    }
  };

  const updateStatus = async (userId, isActive) => {
    try {
      await axios.put(
        `http://localhost:5000/api/users/${userId}/status`,
        { isActive },
        { withCredentials: true }
      );

      fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update account status"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        <button
          onClick={onBack}
          className="mb-5 rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Back to Dashboard
        </button>

        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          User Management
        </h1>

        <p className="mb-6 text-gray-500">
          Manage workspace members, roles and account status.
        </p>

        {loading ? (
          <p>Loading users...</p>
        ) : error && users.length === 0 ? (
          <p className="text-red-600">{error}</p>
        ) : users.length === 0 ? (
          <p className="rounded-lg bg-white p-6">
            No users found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow">
            <table className="w-full text-left">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Account Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-t">
                    <td className="p-4 font-medium">
                      {user.name}
                    </td>

                    <td className="p-4">{user.email}</td>

                    <td className="p-4">
                      <select
                        value={user.role}
                        onChange={(e) =>
                          updateRole(user._id, e.target.value)
                        }
                        className="rounded-lg border p-2"
                      >
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <span
                        className={
                          user.isActive
                            ? "font-medium text-green-600"
                            : "font-medium text-red-600"
                        }
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() =>
                          updateStatus(user._id, !user.isActive)
                        }
                        className={
                          user.isActive
                            ? "rounded-lg bg-red-600 px-3 py-2 text-white"
                            : "rounded-lg bg-green-600 px-3 py-2 text-white"
                        }
                      >
                        {user.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {error && users.length > 0 && (
          <p className="mt-4 text-red-600">{error}</p>
        )}
      </div>
    </div>
  );
}

export default UserManagement;
