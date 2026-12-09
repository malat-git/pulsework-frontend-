
import { useEffect, useState } from "react";
import axios from "axios";

import {
    LayoutDashboard,
    CheckSquare,
    Users,
    MessageSquare,
    Settings,
    Bell,
    Search,
    Plus,
    Clock,
    CheckCircle,
    Circle,
    MoreHorizontal,
    LogOut
} from "lucide-react";

import "./Dashboard.css";

function Dashboard({ onCreateTask })  {
    const [stats, setStats] = useState({
        totalTasks: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
        completedTasks: 0
    });

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5000/api/dashboard/stats",
                    { withCredentials: true }
                );

                if (response.data.success) {
                    setStats(response.data.stats);
                    setTasks(response.data.recentTasks);
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard data"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const formatDate = (date) => {
        if (!date) return "No due date";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="dashboard">

            {/* Sidebar */}
            <aside className="sidebar">
                <h2 className="brand">PulseWorks AI</h2>

                <p className="menu-heading">WORKSPACE</p>

                <nav>
                    <a className="nav-item active">
                        <LayoutDashboard size={18} />
                        Dashboard
                    </a>

                    <a className="nav-item">
                        <CheckSquare size={18} />
                        My Tasks
                    </a>

                    <a className="nav-item">
                        <Users size={18} />
                        Team Members
                    </a>

                    <a className="nav-item">
                        <MessageSquare size={18} />
                        Messages
                    </a>

                    <a className="nav-item">
                        <Settings size={18} />
                        Settings
                    </a>
                </nav>

                <div className="sidebar-bottom">
                    <LogOut size={18} />
                    <span>Logout</span>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">

                {/* Navbar */}
                <header className="dashboard-header">
                    <div>
                        <h2>Dashboard</h2>
                        <p>Welcome back! Here's your workspace overview.</p>
                    </div>

                    <div className="header-actions">
                        <button className="icon-button">
                            <Search size={19} />
                        </button>

                        <button className="icon-button">
                            <Bell size={19} />
                        </button>

                        <div className="profile-avatar">M</div>
                    </div>
                </header>

                {/* Overview */}
                <section className="overview">
                    <div className="section-heading">
                        <div>
                            <h2>Overview</h2>
                            <p>Track your team's progress</p>
                        </div>

                        <button
    className="new-task-button"
    onClick={onCreateTask}
>
    <Plus size={17} />
    New Task
</button>
                    </div>

                    {/* Statistics */}
                    <div className="stats-grid">

                        <div className="stat-card">
                            <div className="stat-icon blue">
                                <CheckSquare />
                            </div>
                            <p>Total Tasks</p>
                            <h2>{stats.totalTasks}</h2>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon orange">
                                <Clock />
                            </div>
                            <p>Pending</p>
                            <h2>{stats.pendingTasks}</h2>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon purple">
                                <Circle />
                            </div>
                            <p>In Progress</p>
                            <h2>{stats.inProgressTasks}</h2>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon green">
                                <CheckCircle />
                            </div>
                            <p>Completed</p>
                            <h2>{stats.completedTasks}</h2>
                        </div>

                    </div>
                </section>

                {/* Recent Tasks */}
                <section className="task-section">
                    <div className="section-heading">
                        <div>
                            <h2>Recent Tasks</h2>
                            <p>Overview of your latest tasks</p>
                        </div>

                        <button className="view-all">
                            View All
                        </button>
                    </div>

                    <div className="task-table">
                        <div className="task-table-header">
                            <span>Task</span>
                            <span>Priority</span>
                            <span>Status</span>
                            <span>Due Date</span>
                            <span></span>
                        </div>

                        {loading ? (
                            <p className="p-4">Loading tasks...</p>
                        ) : error ? (
                            <p className="p-4 text-red-600">{error}</p>
                        ) : tasks.length === 0 ? (
                            <p className="p-4">No tasks available. Create your first task!</p>
                        ) : (
                            tasks.map((task) => (
                                <div className="task-row" key={task._id}>
                                    <div>
                                        <h4>{task.title}</h4>
                                        <p>
                                            Assigned to: {task.assignedTo?.name || "Unknown"}
                                        </p>
                                    </div>

                                    <span className={`priority ${(task.priority || "medium").toLowerCase()}`}>
                                        {task.priority}
                                    </span>

                                    <span className={`status ${(task.status || "pending").toLowerCase().replace(" ", "-")}`}>
                                        {task.status}
                                    </span>

                                    <span className="due-date">
                                        {formatDate(task.dueDate)}
                                    </span>

                                    <MoreHorizontal size={19} />
                                </div>
                            ))
                        )}
                    </div>
                </section>

                {/* Activity Feed */}
                <section className="activity-section">
                    <h2>Recent Activity</h2>

                    <div className="activity-item">
                        <div className="activity-avatar">M</div>
                        <div>
                            <p>
                                <strong>PulseWorks AI</strong> dashboard data
                                synchronized with MongoDB.
                            </p>
                            <span>Live data</span>
                        </div>
                    </div>
                </section>

            </main>
        </div>
    );
}

export default Dashboard;
