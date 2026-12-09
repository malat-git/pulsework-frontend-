
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { RefreshCw, Activity, Clock, User, AlertCircle } from "lucide-react";
import "./ActivityHistory.css";

function ActivityHistory() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchActivity = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `http://localhost:5000/api/activity?page=${page}&limit=10`,
        { withCredentials: true }
      );

      setLogs(response.data.logs || []);
      setTotalPages(Math.max(1, response.data.totalPages || 1));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load activity history."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    const activityTimer = window.setTimeout(fetchActivity, 0);

    return () => window.clearTimeout(activityTimer);
  }, [fetchActivity]);

  const getActionColor = (action) => {
    if (action === "LOGIN") return "activity-green";
    if (action === "LOGOUT") return "activity-gray";
    if (action === "TASK_CREATED") return "activity-blue";
    if (action === "TASK_UPDATED") return "activity-orange";
    if (action === "TASK_DELETED") return "activity-red";
    if (action === "TASK_ASSIGNED") return "activity-purple";
    return "activity-gray";
  };

  return (
    <div className="activity-page">
      <div className="activity-header">
        <div>
          <h1>Activity History</h1>
          <p>Track actions and updates in your workspace.</p>
        </div>

        <button
          className="activity-refresh"
          onClick={fetchActivity}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="activity-summary">
        <div className="activity-summary-icon">
          <Activity size={24} />
        </div>
        <div>
          <h3>Workspace Activity</h3>
          <p>Recent actions recorded by PulseWorks AI</p>
        </div>
      </div>

      <div className="activity-card">
        <div className="activity-card-heading">
          <h2>Recent Activities</h2>
          <span>{logs.length} records on this page</span>
        </div>

        {loading ? (
          <p className="activity-message">Loading activities...</p>
        ) : error ? (
          <div className="activity-error">
            <AlertCircle size={20} />
            {error}
          </div>
        ) : logs.length === 0 ? (
          <div className="activity-empty">
            <Activity size={35} />
            <h3>No activities found</h3>
            <p>Activities will appear here when actions are recorded.</p>
          </div>
        ) : (
          <div className="activity-list">
            {logs.map((log) => (
              <div className="activity-item" key={log._id}>
                <div className="activity-item-icon">
                  <Clock size={19} />
                </div>

                <div className="activity-item-content">
                  <div className="activity-item-top">
                    <h3>{log.description}</h3>
                    <span className={getActionColor(log.action)}>
                      {log.action?.replaceAll("_", " ")}
                    </span>
                  </div>

                  <div className="activity-meta">
                    <span>
                      <User size={14} />
                      {log.user?.name || "Unknown user"}
                    </span>

                    <span>
                      {log.user?.role || log.role || "User"}
                    </span>

                    <span>
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleString()
                        : "Date unavailable"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && (
          <div className="activity-pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage((previous) => previous - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ActivityHistory;
