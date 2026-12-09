
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Bell, CheckCheck, X, UserRound, Activity } from "lucide-react";
import "./App.css";

import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import CreateTask from "./pages/CreateTask";
import TaskList from "./pages/TaskList";
import TaskDetails from "./pages/TaskDetails";
import EditTask from "./pages/EditTask";
import UserManagement from "./pages/UserManagement";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import ActivityHistory from "./pages/ActivityHistory";
import socket from "./socket";

const API = import.meta.env.VITE_API_URL;
function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [view, setView] = useState("login");
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [dashboardKey, setDashboardKey] = useState(0);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [liveMessage, setLiveMessage] = useState("");

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/api/notifications`, {
        withCredentials: true
      });

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
      setNotificationError("");
    } catch (err) {
      console.error("Notification fetch error:", err);
      setNotificationError(
        err.response?.data?.message || "Unable to load notifications"
      );
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    const handleNewNotification = (notification) => {
      setNotifications((previous) => [
        notification,
        ...previous.filter((item) => item._id !== notification._id)
      ]);

      setUnreadCount((previous) => previous + 1);
      setLiveMessage(notification.message || "You have a new notification");
      setShowNotifications(true);
    };

    socket.on("notification:new", handleNewNotification);
    socket.connect();
    const notificationTimer = window.setTimeout(fetchNotifications, 0);

    return () => {
      window.clearTimeout(notificationTimer);
      socket.off("notification:new", handleNewNotification);
      socket.disconnect();
    };
  }, [isAuthenticated, fetchNotifications]);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.post(
        `${API}/api/auth/login`,
        { email, password },
        { withCredentials: true }
      );

      if (response.data.success) {
        setIsAuthenticated(true);
        setView("dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(
        `${API}/api/auth/logout`,
        {},
        { withCredentials: true }
      );

      setIsAuthenticated(false);
      setNotifications([]);
      setUnreadCount(0);
      setShowNotifications(false);
      setLiveMessage("");
      setView("login");
      setEmail("");
      setPassword("");
      setError("");
    } catch (err) {
      console.error("Logout failed:", err);
      setError("Unable to logout. Please try again.");
    }
  };

  const handleMarkRead = async (notificationId) => {
    try {
      await axios.patch(
        `${API}/api/notifications/${notificationId}/read`,
        {},
        { withCredentials: true }
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Mark notification read error:", err);
      setNotificationError("Unable to mark notification as read");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await axios.patch(
        `${API}/api/notifications/read-all`,
        {},
        { withCredentials: true }
      );

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Mark all read error:", err);
      setNotificationError("Unable to update notifications");
    }
  };

  if (view === "register") {
    return (
      <Register
        onBack={() => setView("login")}
        onRegistered={() => {
          setView("login");
          setError("");
        }}
      />
    );
  }

  if (view === "chat") {
    return (
      <>
        <button
          onClick={() => setView("dashboard")}
          className="m-4 rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Back to Dashboard
        </button>
        <Chat />
      </>
    );
  }

  if (view === "createTask") {
    return (
      <CreateTask
        onBack={() => setView("dashboard")}
        onCreated={() => {
          setDashboardKey((previous) => previous + 1);
          setView("dashboard");
        }}
      />
    );
  }

  if (view === "taskList") {
    return (
      <TaskList
        onBack={() => setView("dashboard")}
        onSelectTask={(taskId) => {
          setSelectedTaskId(taskId);
          setView("taskDetails");
        }}
      />
    );
  }

  if (view === "taskDetails") {
    return (
      <TaskDetails
        taskId={selectedTaskId}
        onBack={() => setView("taskList")}
        onEdit={() => setView("editTask")}
        onDeleted={() => {
          setDashboardKey((previous) => previous + 1);
          setView("taskList");
        }}
      />
    );
  }

  if (view === "editTask") {
    return (
      <EditTask
        taskId={selectedTaskId}
        onBack={() => setView("taskDetails")}
        onUpdated={() => {
          setDashboardKey((previous) => previous + 1);
          setView("taskDetails");
        }}
      />
    );
  }

  if (view === "userManagement") {
    return <UserManagement onBack={() => setView("dashboard")} />;
  }

  if (view === "profile") {
    return (
      <Profile
        onBack={() => setView("dashboard")}
        onLogout={handleLogout}
      />
    );
  }

  // ACTIVITY HISTORY PAGE
  if (view === "activityHistory") {
    return (
      <>
        <button
          onClick={() => setView("dashboard")}
          className="m-4 rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Back to Dashboard
        </button>
        <ActivityHistory />
      </>
    );
  }

  if (view === "dashboard") {
    return (
      <>
        <div className="relative z-20 flex flex-wrap items-center justify-end gap-3 bg-white p-3 shadow">

          <button
            onClick={() => setView("taskList")}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white"
          >
            View All Tasks
          </button>

          <button
            onClick={() => setView("userManagement")}
            className="rounded-lg bg-purple-600 px-4 py-2 text-white"
          >
            Manage Users
          </button>

          <button
            onClick={() => setView("activityHistory")}
            className="flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-2 text-white"
          >
            <Activity size={18} />
            Activity History
          </button>

          <button
            onClick={() => setView("chat")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white"
          >
            Open Messages
          </button>

          <button
            onClick={() => setView("profile")}
            className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-white"
          >
            <UserRound size={18} />
            Profile & Settings
          </button>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications((previous) => !previous);
                setLiveMessage("");
              }}
              className="relative rounded-lg border border-gray-200 p-2 text-gray-700 hover:bg-gray-100"
              title="Notifications"
            >
              <Bell size={23} />

              {unreadCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {/* Notification History */}
            {showNotifications && (
              <div className="absolute right-0 top-12 z-50 w-80 max-w-[90vw] rounded-xl border bg-white shadow-xl sm:w-96">

                <div className="flex items-center justify-between border-b p-4">
                  <h3 className="font-bold text-gray-800">
                    Notifications ({unreadCount} unread)
                  </h3>

                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-gray-500 hover:text-gray-800"
                  >
                    <X size={20} />
                  </button>
                </div>

                {notificationError && (
                  <p className="p-3 text-sm text-red-600">
                    {notificationError}
                  </p>
                )}

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-6 text-center text-sm text-gray-500">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification._id}
                        className={`border-b p-4 ${
                          notification.isRead ? "bg-white" : "bg-blue-50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-gray-800">
                              {notification.title}
                            </p>

                            <p className="mt-1 text-sm text-gray-600">
                              {notification.message}
                            </p>

                            {notification.task?.title && (
                              <p className="mt-1 text-xs text-indigo-600">
                                Task: {notification.task.title}
                              </p>
                            )}

                            <p className="mt-2 text-xs text-gray-400">
                              {new Date(notification.createdAt).toLocaleString()}
                            </p>
                          </div>

                          {!notification.isRead && (
                            <button
                              onClick={() => handleMarkRead(notification._id)}
                              className="shrink-0 text-xs font-semibold text-blue-600"
                            >
                              Mark read
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {notifications.some((item) => !item.isRead) && (
                  <button
                    onClick={handleMarkAllRead}
                    className="flex w-full items-center justify-center gap-2 p-3 text-sm font-semibold text-blue-600 hover:bg-gray-50"
                  >
                    <CheckCheck size={17} />
                    Mark all as read
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-gray-700 px-4 py-2 text-white"
          >
            Logout
          </button>
        </div>

        {/* Live Notification Message */}
        {liveMessage && (
          <div className="fixed right-5 top-20 z-50 max-w-sm rounded-xl border border-blue-200 bg-white p-4 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold text-gray-800">New Notification</p>
                <p className="mt-1 text-sm text-gray-600">{liveMessage}</p>
              </div>

              <button
                onClick={() => setLiveMessage("")}
                className="text-gray-500"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        <Dashboard
          key={dashboardKey}
          onCreateTask={() => setView("createTask")}
        />
      </>
    );
  }

  return (
    <div className="app-container">
      <div className="login-card">
        <h2>PulseWorks AI</h2>

        <form onSubmit={handleLogin}>
          <label>Email</label>
          <input
            type="email"
            placeholder="name@college.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="error-message">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="signup-text">Don't have an account?</p>

        <button
          onClick={() => {
            setError("");
            setView("register");
          }}
          className="mt-3 w-full rounded-lg border border-blue-600 p-3 text-blue-600"
        >
          Create New Account
        </button>
      </div>
    </div>
  );
}

export default App;
