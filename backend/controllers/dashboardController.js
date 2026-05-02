const Task = require("../models/Task");
const User = require("../models/User");

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const isAdmin = req.user.role === "ADMIN";

    let tasks;
    let totalUsers = 0;

    if (isAdmin) {
      // Admin sees counts for all tasks in the system
      tasks = await Task.find({});
      totalUsers = await User.countDocuments({ role: { $ne: "ADMIN" } });
    } else {
      // Member only sees their assigned tasks
      tasks = await Task.find({ assignedTo: userId });
    }

    const overdue = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "DONE"
    );

    res.status(200).json({
      success: true,
      total: tasks.length,
      completed: tasks.filter((t) => t.status === "DONE").length,
      inProgress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
      todo: tasks.filter((t) => t.status === "TODO").length,
      overdue: overdue.length,
      totalUsers,
      tasks,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};
