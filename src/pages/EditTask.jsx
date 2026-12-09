
import { useEffect, useState } from "react";
import axios from "axios";

function EditTask({ taskId, onBack, onUpdated }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    status: "Pending",
    dueDate: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/tasks/${taskId}`,
          { withCredentials: true }
        );

        const task = response.data.task;

        setForm({
          title: task.title || "",
          description: task.description || "",
          priority: task.priority || "Medium",
          status: task.status || "Pending",
          dueDate: task.dueDate
            ? new Date(task.dueDate).toISOString().split("T")[0]
            : ""
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load task"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskId]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.dueDate
    ) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.put(
        `http://localhost:5000/api/tasks/${taskId}`,
        form,
        { withCredentials: true }
      );

      if (response.data.success) {
        alert("Task updated successfully!");
        onUpdated();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update task"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-6">Loading task...</p>;
  }

  if (error && !form.title) {
    return (
      <div className="p-6">
        <p className="mb-4 text-red-600">{error}</p>
        <button onClick={onBack}>Back</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow">
        <button
          onClick={onBack}
          className="mb-6 rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Back
        </button>

        <h1 className="mb-6 text-2xl font-bold text-gray-800">
          Edit Task
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block font-medium">Task Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              rows="4"
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Priority</label>
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium">Due Date</label>
            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              required
            />
          </div>

          {error && (
            <p className="text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditTask;
