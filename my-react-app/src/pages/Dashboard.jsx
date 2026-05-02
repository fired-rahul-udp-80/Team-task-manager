import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Layout from "../components/layout/Layout";
import Button from "../components/common/Button";
import api from "../services/api";

const cardStyles = [
  {
    title: "Total Task",
    key: "total",
    description: "All tasks assigned to you",
    border: "border-cyan-300",
    bg: "bg-cyan-50",
    text: "text-cyan-700",
  },
  {
    title: "Completed Task",
    key: "completed",
    description: "Tasks you have finished",
    border: "border-emerald-300",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
  },
  {
    title: "Due Task",
    key: "overdue",
    description: "Tasks past their due date",
    border: "border-rose-300",
    bg: "bg-rose-50",
    text: "text-rose-700",
  },
  {
    title: "Total Users",
    key: "totalUsers",
    description: "Non-admin users in the system",
    border: "border-violet-300",
    bg: "bg-violet-50",
    text: "text-violet-700",
    isClickable: true,
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    overdue: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [showUsersModal, setShowUsersModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserTasks, setSelectedUserTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignTask, setAssignTask] = useState({ title: "", description: "", dueDate: "" });
  const [showNoTasksModal, setShowNoTasksModal] = useState(false);
  const [unassignedTasks, setUnassignedTasks] = useState([]);
  const [loadingUnassigned, setLoadingUnassigned] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    fetchDashboard();
    fetchProfile();
    fetchUsers();
  }, []);

  const fetchUnassignedTasks = async () => {
    setLoadingUnassigned(true);
    try {
      const response = await api.get("/task/unassigned");
      if (response.data?.success) {
        setUnassignedTasks(response.data.tasks || []);
      }
    } catch (error) {
      toast.error("Failed to load unassigned tasks.");
    } finally {
      setLoadingUnassigned(false);
    }
  };

  const handleAssignExisting = async (taskId) => {
    if (!selectedUser) return;
    try {
      await api.put("/task/assign", { taskId, userId: selectedUser._id });
      toast.success("Task assigned successfully.");
      fetchUnassignedTasks();
      fetchUserTasks(selectedUser);
    } catch (error) {
      toast.error(error?.response?.data?.msg || "Failed to assign task.");
    }
  };

  const fetchDashboard = async () => {
    try {
      const response = await api.get("/dashboard/dashboard");
      if (response.data?.success) {
        setStats({
          total: response.data.total || 0,
          completed: response.data.completed || 0,
          overdue: response.data.overdue || 0,
          totalUsers: response.data.totalUsers || 0,
        });
      } else {
        toast.error("Unable to load dashboard stats.");
      }
    } catch (error) {
      toast.error("Failed to fetch dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await api.get("/auth/me");
      if (response.data?.success) {
        setCurrentUser(response.data.user);
      }
    } catch {
      // ignore profile failures
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await api.get("/user/list");
      if (response.data?.success) {
        setUsers(response.data.users || []);
      } else {
        toast.error("Unable to load user list.");
      }
    } catch (error) {
      toast.error("Failed to load users.");
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchUserTasks = async (user) => {
    setSelectedUser(user);
    setSelectedUserTasks([]);
    setShowNoTasksModal(false);
    setLoadingTasks(true);

    try {
      const response = await api.get(`/user/${user._id}/tasks`);
      if (response.data?.success) {
        const tasks = response.data.tasks || [];
        setSelectedUserTasks(tasks);
        if (tasks.length === 0) {
          setShowNoTasksModal(true);
        }
      } else {
        toast.error("Unable to load user tasks.");
      }
    } catch (error) {
      const message = error?.response?.data?.msg || "Failed to load user tasks.";
      toast.error(message);
    } finally {
      setLoadingTasks(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      // ignore backend errors and still clear local state
    } finally {
      localStorage.removeItem("token");
      toast.success("Logged out successfully.");
      navigate("/");
    }
  };

  const handleOpenUsersModal = async () => {
    setShowUsersModal(true);
    await fetchUsers();
  };

  const handleCloseUsersModal = () => {
    setShowUsersModal(false);
    setSelectedUser(null);
    setSelectedUserTasks([]);
  };

  const handleOpenAssignModal = () => {
    setAssignTask({ title: "" , description: "", dueDate: "" });
    setShowAssignModal(true);
    fetchUnassignedTasks();
  };

  const handleCloseAssignModal = () => {
    setShowAssignModal(false);
  };

  const handleCloseNoTasksModal = () => {
    setShowNoTasksModal(false);
  };

  const handleAssignChange = (event) => {
    const { name, value } = event.target;
    setAssignTask((prev) => ({ ...prev, [name]: value }));
  };

  const handleAssignTask = async () => {
    if (!assignTask.title.trim()) {
      toast.error("Task title is required.");
      return;
    }
    if (!selectedUser) {
      toast.error("Please select a user.");
      return;
    }

    try {
      await api.post("/task/create-task", {
        ...assignTask,
        assignedTo: selectedUser._id,
      });
      toast.success("Task assigned successfully.");
      setShowAssignModal(false);
      fetchUserTasks(selectedUser);
    } catch (error) {
      const message = error?.response?.data?.msg || "Failed to assign task.";
      toast.error(message);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Dashboard</h2>
            <p className="text-sm text-slate-500">Overview of your tasks and non-admin users.</p>
          </div>
          <Button onClick={handleLogout} type="secondary">
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cardStyles
            .filter((card) => {
              if (currentUser?.role !== "ADMIN" && card.key === "totalUsers") {
                return false;
              }
              return true;
            })
            .map((card) => (
              <div
                key={card.key}
                onClick={card.isClickable ? handleOpenUsersModal : undefined}
                className={`rounded-3xl border p-5 shadow-sm ${card.bg} ${card.border} ${card.isClickable ? "cursor-pointer transition hover:-translate-y-1" : ""}`}
              >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${card.text}`}>{card.title}</p>
                  <p className="text-xs text-slate-500">{card.description}</p>
                </div>
                <div className={`h-11 w-11 rounded-2xl ${card.bg} ${card.border} flex items-center justify-center`}>
                  <span className={`text-base font-bold ${card.text}`}>%</span>
                </div>
              </div>
              <div className="flex items-end justify-between gap-4">
                <p className={`text-4xl font-semibold ${card.text}`}>{loading ? "--" : stats[card.key]}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">current</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-slate-900">Team Members</h3>
          <Button onClick={handleOpenUsersModal} type="secondary">View All Users</Button>
        </div>
        
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-sm font-semibold text-slate-700">Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-700">Email</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-700">Role</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loadingUsers ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-500">Loading members...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-500">No members found.</td>
                </tr>
              ) : (
                users.slice(0, 5).map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">{user.name}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm">
                      <button
                        onClick={() => fetchUserTasks(user).then(() => handleOpenAssignModal())}
                        className="font-semibold text-indigo-600 hover:text-indigo-900 transition-colors"
                      >
                        Assign Task
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {users.length > 5 && (
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-center">
              <button onClick={handleOpenUsersModal} className="text-sm font-medium text-slate-600 hover:text-slate-900">
                View all {users.length} members
              </button>
            </div>
          )}
        </div>
      </div>

      {showUsersModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/70 p-4 pt-16">
          <div className="w-full max-w-6xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-2xl font-semibold">Non-admin users</h3>
                <p className="text-sm text-slate-500">Click a user to see details, tasks and assign a new task.</p>
              </div>
              <div className="flex items-center gap-3">
                {selectedUser && (currentUser?.role === "ADMIN" || currentUser?._id === selectedUser._id) && (
                  <Button onClick={handleOpenAssignModal}>Assign Task</Button>
                )}
                <button
                  type="button"
                  onClick={handleCloseUsersModal}
                  className="rounded-2xl border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-800">Users ({users.length})</p>
                    {loadingUsers && <span className="text-xs text-slate-500">Loading...</span>}
                  </div>
                </div>

                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
                  {users.length === 0 ? (
                    <div className="p-6 text-sm text-slate-600">No non-admin users found.</div>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {users.map((user) => (
                        <button
                          key={user._id}
                          type="button"
                          onClick={() => fetchUserTasks(user)}
                          className={`w-full text-left transition hover:bg-slate-50 ${selectedUser?._id === user._id ? "bg-slate-100" : ""}`}
                        >
                          <div className="flex items-center justify-between px-5 py-4">
                            <div>
                              <p className="font-medium text-slate-900">{user.name}</p>
                              <p className="text-sm text-slate-500">{user.email}</p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
                              {user.role}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-3xl border border-slate-200 bg-white p-5">
                  {selectedUser ? (
                    <>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm text-slate-500">Selected user</p>
                          <h4 className="mt-2 text-xl font-semibold text-slate-950">{selectedUser.name}</h4>
                          <p className="mt-1 text-sm text-slate-500">{selectedUser.email}</p>
                        </div>
                        <div className="rounded-2xl bg-slate-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">
                          {selectedUser.role}
                        </div>
                      </div>
                      <div className="mt-5 space-y-3 rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                        <div className="flex justify-between">
                          <span className="font-medium">Joined</span>
                          <span>{new Date(selectedUser.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="mt-6">
                        <p className="mb-4 text-sm font-semibold text-slate-800">Assigned tasks</p>
                        {loadingTasks ? (
                          <p className="text-sm text-slate-500">Loading tasks...</p>
                        ) : selectedUserTasks.length === 0 ? (
                          <p className="text-sm text-slate-500">No tasks assigned yet.</p>
                        ) : (
                          <div className="space-y-3">
                            {selectedUserTasks.map((task) => (
                              <div key={task._id} className="rounded-3xl border border-slate-200 p-4">
                                <div className="flex items-start justify-between gap-4">
                                  <div>
                                    <p className="font-semibold text-slate-900">{task.title}</p>
                                    <p className="mt-1 text-sm text-slate-500">{task.project?.name || "No project"}</p>
                                  </div>
                                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">
                                    {task.status.replace("_", " ")}
                                  </span>
                                </div>
                                {task.dueDate && (
                                  <p className="mt-3 text-sm text-slate-500">Due date: {new Date(task.dueDate).toLocaleDateString()}</p>
                                )}
                                {task.description && (
                                  <p className="mt-2 text-sm text-slate-600">{task.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="text-sm text-slate-500">Select a user from the list to see details and assigned tasks.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAssignModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-4xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-semibold text-slate-900">Assign Task to {selectedUser.name}</h3>
                <p className="mt-1 text-sm text-slate-500">Choose an unassigned task or create a new one.</p>
              </div>
              <button
                type="button"
                onClick={handleCloseAssignModal}
                className="rounded-full border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Existing Tasks List */}
              <div className="space-y-4">
                <p className="text-sm font-semibold text-slate-800">Unassigned Tasks</p>
                <div className="max-h-[400px] overflow-y-auto space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  {loadingUnassigned ? (
                    <p className="text-sm text-slate-500">Loading unassigned tasks...</p>
                  ) : unassignedTasks.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-4">No unassigned tasks found.</p>
                  ) : (
                    unassignedTasks.map((task) => (
                      <div key={task._id} className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold text-slate-900">{task.title}</p>
                            <p className="text-xs text-slate-500">{task.project?.name || "No Project"}</p>
                          </div>
                          <button
                            onClick={() => handleAssignExisting(task._id)}
                            className="rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                          >
                            Assign
                          </button>
                        </div>
                        {task.description && (
                          <p className="text-xs text-slate-600 line-clamp-2">{task.description}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Create New Task Form */}
              <div className="space-y-4">
                <p className="text-sm font-semibold text-slate-800">Create New & Assign</p>
                <div className="space-y-4 rounded-2xl border border-slate-200 p-4">
                  <label className="block text-sm font-medium text-slate-900">
                    Title
                    <input
                      name="title"
                      value={assignTask.title}
                      onChange={handleAssignChange}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                      placeholder="Task title"
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-900">
                    Description
                    <textarea
                      name="description"
                      value={assignTask.description}
                      onChange={handleAssignChange}
                      rows={3}
                      className="mt-2 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                      placeholder="Optional description"
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-900">
                    Due Date
                    <input
                      type="date"
                      name="dueDate"
                      value={assignTask.dueDate}
                      onChange={handleAssignChange}
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                    />
                  </label>
                  <Button onClick={handleAssignTask} className="w-full">Create & Assign</Button>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={handleCloseAssignModal}
                className="rounded-2xl border border-slate-300 bg-white px-8 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {showNoTasksModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-semibold text-slate-950">No Tasks Found</h3>
                <p className="mt-2 text-sm text-slate-500">There are no tasks created by admin for {selectedUser.name} yet.</p>
              </div>
              <button
                type="button"
                onClick={handleCloseNoTasksModal}
                className="rounded-full border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>

            <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
              <p className="font-medium text-slate-900">Next steps</p>
              <ul className="mt-3 space-y-2 list-disc pl-5 text-slate-600">
                <li>Ask the admin to create a task for this user.</li>
                <li>Use the Assign Task button in the users modal to create one.</li>
                <li>Refresh the selected user to see task details.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Dashboard;
