const User = require("../models/User");
const Task = require("../models/Task");

exports.listNonAdminUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "ADMIN" } }).select("name email role createdAt");

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

exports.getUserTasks = async (req, res) => {
  try {
    const { userId } = req.params;

    if (req.user.role !== "ADMIN" && req.user.id !== userId) {
      return res.status(403).json({ success: false, msg: "Forbidden" });
    }

    const tasks = await Task.find({ assignedTo: userId })
      .populate("project", "name")
      .populate("assignedTo", "name email");

    res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};
