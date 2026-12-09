
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

function TaskList({ onBack ,onSelectTask }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/tasks",
        {
          params: { search, status, sortBy, order },
          withCredentials: true
        }
      );

      setTasks(response.data.tasks || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load tasks");
    } finally {
      setLoading(false);
    }
  }, [search, status, sortBy, order]);

  useEffect(() => {
    const taskTimer = window.setTimeout(fetchTasks, 0);

    return () => window.clearTimeout(taskTimer);
  }, [fetchTasks]);

  const updateStatus = async (taskId, newStatus) => {
    try {
      await axios.put(
        `http://localhost:5000/api/tasks/${taskId}`,
        { status: newStatus },
        { withCredentials: true }
      );

      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update status");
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
          Task Management
        </h1>

        <p className="mb-6 text-gray-500">
          View, search, filter, sort and update workspace tasks.
        </p>

        <div className="mb-6 flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border bg-white p-3"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border bg-white p-3"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border bg-white p-3"
          >
            <option value="createdAt">Recently Created</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>

          <select
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="rounded-lg border bg-white p-3"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        {loading ? (
          <p>Loading tasks...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : tasks.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-gray-500">
            No tasks found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow">
            <table className="w-full text-left">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-4">Task</th>
                  <th className="p-4">Assigned To</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Due Date</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id} className="border-t">
                    <td className="p-4">
                      <button
  onClick={() => onSelectTask(task._id)}
  className="font-semibold text-blue-600 hover:underline"
>
  {task.title}
</button>
                      <p className="text-sm text-gray-500">
                        {task.description}
                      </p>
                    </td>

                    <td className="p-4">
                      {task.assignedTo?.name || "Unassigned"}
                    </td>

                    <td className="p-4">{task.priority}</td>

                    <td className="p-4">
                      <select
                        value={task.status}
                        onChange={(e) =>
                          updateStatus(task._id, e.target.value)
                        }
                        className="rounded-lg border p-2"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>

                    <td className="p-4">
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskList;
