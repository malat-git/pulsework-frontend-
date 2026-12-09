
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000";

function TaskDetails({ taskId, onBack, onEdit, onDeleted }) {
  const [task, setTask] = useState(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const fetchTask = async () => {
    const response = await axios.get(`${API}/api/tasks/${taskId}`, {
      withCredentials: true
    });
    setTask(response.data.task);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [taskResponse, profileResponse] = await Promise.all([
          axios.get(`${API}/api/tasks/${taskId}`, {
            withCredentials: true
          }),
          axios.get(`${API}/api/auth/profile`, {
            withCredentials: true
          })
        ]);

        setTask(taskResponse.data.task);
        setRole(profileResponse.data.user.role);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load task details");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [taskId]);

  const generateSummary = async () => {
    try {
      setAiLoading(true);
      setAiError("");
      setSummary("");

      const response = await axios.post(
        `${API}/api/ai/summary/${taskId}`,
        {},
        { withCredentials: true }
      );

      setSummary(response.data.summary);
    } catch (err) {
      setAiError(err.response?.data?.message || "Unable to generate AI summary");
    } finally {
      setAiLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setUploadMessage("Please select a file first.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (!allowedTypes.includes(file.type)) {
      setUploadMessage("Only JPG, PNG, PDF, DOC and DOCX files are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadMessage("File size must be 5 MB or less.");
      return;
    }

    try {
      setUploading(true);
      setUploadMessage("");

      const formData = new FormData();
      formData.append("attachment", file);

      await axios.post(
        `${API}/api/uploads/task/${taskId}`,
        formData,
        { withCredentials: true }
      );

      await fetchTask();
      setFile(null);
      setUploadMessage("File uploaded successfully!");
    } catch (err) {
      setUploadMessage(
        err.response?.data?.message || "File upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await axios.delete(`${API}/api/tasks/${taskId}`, {
        withCredentials: true
      });
      alert("Task deleted successfully!");
      onDeleted();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete task");
    }
  };

  if (loading) return <p className="p-6">Loading task details...</p>;

  if (error && !task) {
    return (
      <div className="p-6">
        <p className="mb-4 text-red-600">{error}</p>
        <button onClick={onBack}>Back</button>
      </div>
    );
  }

  if (!task) return <p className="p-6">Task not found.</p>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow">
        <button
          onClick={onBack}
          className="mb-6 rounded-lg bg-gray-700 px-4 py-2 text-white"
        >
          Back to Tasks
        </button>

        <h1 className="mb-2 text-3xl font-bold text-gray-800">{task.title}</h1>
        <p className="mb-6 text-gray-600">{task.description}</p>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Priority</p>
            <p className="font-semibold">{task.priority}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <p className="font-semibold">{task.status}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Assigned To</p>
            <p className="font-semibold">{task.assignedTo?.name || "Unassigned"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Created By</p>
            <p className="font-semibold">{task.createdBy?.name || "Unknown"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Due Date</p>
            <p className="font-semibold">
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "-"}
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <h2 className="mb-3 text-xl font-bold text-blue-900">Task Attachment</h2>

          {task.attachment ? (
            <div className="mb-4">
              <a
                href={task.attachment}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-blue-700 underline"
              >
                View / Download Current Attachment
              </a>
            </div>
          ) : (
            <p className="mb-4 text-sm text-gray-600">No attachment uploaded yet.</p>
          )}

          <label className="mb-2 block font-medium text-gray-700">
            Select a file (JPG, PNG, PDF, DOC, DOCX — max 5 MB)
          </label>

          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setUploadMessage("");
            }}
            className="mb-3 block w-full rounded-lg border bg-white p-3"
          />

          {file && (
            <p className="mb-3 text-sm text-gray-600">
              Selected: {file.name}
            </p>
          )}

          <button
            onClick={handleUpload}
            disabled={uploading || !file}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload Attachment"}
          </button>

          {uploadMessage && (
            <p className="mt-3 text-sm font-medium text-gray-700">
              {uploadMessage}
            </p>
          )}
        </div>

        <div className="mt-8 rounded-xl border border-purple-200 bg-purple-50 p-5">
          <h2 className="mb-3 text-xl font-bold text-purple-900">
            AI Task Assistant
          </h2>
          <p className="mb-4 text-sm text-gray-600">
            Generate a summary, objective and action points for this task.
          </p>

          <button
            onClick={generateSummary}
            disabled={aiLoading}
            className="rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            {aiLoading ? "Generating Summary..." : "Generate AI Summary"}
          </button>

          {aiError && <p className="mt-4 text-red-600">{aiError}</p>}

          {summary && (
            <div className="mt-5 whitespace-pre-wrap rounded-lg bg-white p-5 text-gray-800 shadow-sm">
              <h3 className="mb-3 font-bold text-purple-800">Generated Summary</h3>
              {summary}
            </div>
          )}
        </div>

        {error && <p className="mt-4 text-red-600">{error}</p>}

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={onEdit}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white"
          >
            Edit Task
          </button>

          {role === "admin" && (
            <button
              onClick={handleDelete}
              className="rounded-lg bg-red-600 px-5 py-2 text-white"
            >
              Delete Task
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskDetails;
