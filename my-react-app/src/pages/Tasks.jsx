import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Layout from "../components/layout/Layout";
import Button from "../components/common/Button";
import TaskList from "../components/tasks/TaskList";
import api from "../services/api";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", description: "", project: "", dueDate: "" });
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);

  const loadTasks = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/task/list");
      setTasks(res.data.tasks || []);
    } catch (err) {
      const message = err?.response?.data?.msg || "Failed to load tasks.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      const res = await api.get("/project/list");
      setProjects(res.data.projects || []);
    } catch (err) {
      // silently fail if project list unavailable
    }
  };

  const loadProfile = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.user);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadTasks();
    loadProjects();
    loadProfile();
  }, []);

  const handleOpenModal = () => {
    setNewTask({ title: "", description: "", project: projects[0]?._id || "", dueDate: "" });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewTask((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) {
      toast.error("Task title is required.");
      return;
    }

    setSaving(true);
    try {
      const res = await api.post("/task/create-task", newTask);
      setTasks((prev) => [res.data.task, ...prev]);
      toast.success("Task created successfully.");
      setShowModal(false);
      setNewTask({ title: "", description: "", project: projects[0]?._id || "", dueDate: "" });
    } catch (err) {
      const message = err?.response?.data?.msg || "Failed to create task.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (taskId, status) => {
    try {
      const res = await api.put("/task/update-task-status", { taskId, status });
      setTasks((prev) => prev.map((task) => (task._id === taskId ? res.data.task : task)));
      toast.success("Task status updated.");
    } catch (err) {
      const message = err?.response?.data?.msg || "Failed to update status.";
      toast.error(message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await api.delete(`/task/${taskId}`);
      setTasks((prev) => prev.filter((task) => task._id !== taskId));
      toast.success("Task deleted successfully.");
    } catch (err) {
      const message = err?.response?.data?.msg || "Failed to delete task.";
      toast.error(message);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Tasks</h2>
            <p className="text-sm text-slate-500">Manage your tasks and update status directly.</p>
          </div>
          {user?.role === "ADMIN" && <Button onClick={handleOpenModal}>Create Task</Button>}
        </div>

        {loading ? (
          <div className="text-slate-600">Loading tasks...</div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
        ) : tasks.length === 0 ? (
          <div className="text-slate-600">No tasks available.</div>
        ) : (
          <TaskList tasks={tasks} onStatusUpdate={handleStatusUpdate} onDeleteTask={handleDeleteTask} userRole={user?.role} />
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/20 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-semibold text-slate-950">New Task</h3>
                <p className="mt-1 text-sm text-slate-500">Create a task and assign it to a project.</p>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-full border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid gap-4">
              <label className="block text-sm font-medium text-slate-900">
                Title
                <input
                  name="title"
                  value={newTask.title}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                  placeholder="Task title"
                />
              </label>

              <label className="block text-sm font-medium text-slate-900">
                Description
                <textarea
                  name="description"
                  value={newTask.description}
                  onChange={handleChange}
                  rows={4}
                  className="mt-2 w-full resize-none rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                  placeholder="Optional description"
                />
              </label>

              <label className="block text-sm font-medium text-slate-900">
                Project
                <select
                  name="project"
                  value={newTask.project}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                >
                  <option value="">No project</option>
                  {projects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium text-slate-900">
                Due Date
                <input
                  type="date"
                  name="dueDate"
                  value={newTask.dueDate}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <Button onClick={handleCreateTask} disabled={saving}>
                {saving ? "Saving..." : "Create Task"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Tasks;
