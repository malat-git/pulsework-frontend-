
import { useEffect, useState } from "react";
import axios from "axios";

function CreateTask({ onBack, onCreated }) {
    const [form, setForm] = useState({
        title: "",
        description: "",
        priority: "Medium",
        status: "Pending",
        dueDate: "",
        assignedTo: ""
    });

    const [users, setUsers] = useState([]);
    const [role, setRole] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const profileResponse = await axios.get(
                    "http://localhost:5000/api/auth/profile",
                    { withCredentials: true }
                );

                const currentUser = profileResponse.data.user;
                setRole(currentUser.role);

                if (currentUser.role === "member") {
                    setForm((previous) => ({
                        ...previous,
                        assignedTo: currentUser._id
                    }));
                } else {
                    const usersResponse = await axios.get(
                        "http://localhost:5000/api/users",
                        { withCredentials: true }
                    );

                    setUsers(usersResponse.data.users || []);
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load user information"
                );
            }
        };

        loadData();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.title.trim() || !form.description.trim() ||
            !form.dueDate || !form.assignedTo) {
            setError("Please complete all required fields.");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "http://localhost:5000/api/tasks",
                form,
                { withCredentials: true }
            );

            if (response.data.success) {
                alert("Task created successfully!");
                onCreated();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create task"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow">
                <h2 className="mb-6 text-2xl font-bold">
                    Create New Task
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="mb-1 block font-medium">
                            Task Title
                        </label>
                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Enter task title"
                            className="w-full rounded-lg border p-3"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-1 block font-medium">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Describe the task"
                            className="w-full rounded-lg border p-3"
                            rows="4"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-1 block font-medium">
                            Priority
                        </label>
                        <select
                            name="priority"
                            value={form.priority}
                            onChange={handleChange}
                            className="w-full rounded-lg border p-3"
                        >
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block font-medium">
                            Status
                        </label>
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="w-full rounded-lg border p-3"
                        >
                            <option>Pending</option>
                            <option>In Progress</option>
                            <option>Completed</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block font-medium">
                            Due Date
                        </label>
                        <input
                            type="date"
                            name="dueDate"
                            value={form.dueDate}
                            onChange={handleChange}
                            min={new Date().toISOString().split("T")[0]}
                            className="w-full rounded-lg border p-3"
                            required
                        />
                    </div>

                    {role === "admin" && (
                        <div>
                            <label className="mb-1 block font-medium">
                                Assign To
                            </label>
                            <select
                                name="assignedTo"
                                value={form.assignedTo}
                                onChange={handleChange}
                                className="w-full rounded-lg border p-3"
                                required
                            >
                                <option value="">Select a member</option>
                                {users
                                    .filter((user) =>
                                        user.role === "member" && user.isActive
                                    )
                                    .map((user) => (
                                        <option key={user._id} value={user._id}>
                                            {user.name} ({user.email})
                                        </option>
                                    ))}
                            </select>
                        </div>
                    )}

                    {error && (
                        <p className="text-sm text-red-600">{error}</p>
                    )}

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-blue-600 px-5 py-3 text-white"
                        >
                            {loading ? "Creating..." : "Create Task"}
                        </button>

                        <button
                            type="button"
                            onClick={onBack}
                            className="rounded-lg bg-gray-200 px-5 py-3"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreateTask;
