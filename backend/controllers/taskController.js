const Task = require("../models/Task");

exports.createTask = async (req, res) => {
  try {
    const assignedTo =
      req.body.assignedTo && req.user.role === "ADMIN"
        ? req.body.assignedTo
        : (req.user.role === "ADMIN" ? null : req.user.id);

    const task = await Task.create({
      ...req.body,
      assignedTo,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      task,
      message: "Task created successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

exports.getTasks = async (req, res) => {
  try {
    let query = { assignedTo: req.user.id };

    if (req.user.role === "ADMIN") {
      query = {}; // Admins should see all tasks
    }

    const tasks = await Task.find(query)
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

exports.updateTaskStatus = async (req, res) => {
  try {
    const { taskId, status } = req.body;

    if (!["TODO", "IN_PROGRESS", "DONE"].includes(status)) {
      return res.status(400).json({ success: false, msg: "Invalid status value" });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ success: false, msg: "Task not found" });
    }

    if (task.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, msg: "Not authorized to update this task" });
    }

    task.status = status;
    await task.save();

    res.status(200).json({
      success: true,
      task,
      message: "Task status updated successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

exports.getUnassignedTasks = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ success: false, msg: "Only admins can fetch unassigned tasks" });
    }

    const tasks = await Task.find({ 
      $or: [
        { assignedTo: { $exists: false } },
        { assignedTo: null }
      ]
    }).populate("project", "name");

    res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

exports.assignTask = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ success: false, msg: "Only admins can assign tasks" });
    }

    const { taskId, userId } = req.body;

    const task = await Task.findByIdAndUpdate(
      taskId,
      { assignedTo: userId },
      { new: true }
    );

    if (!task) {
      return res.status(404).json({ success: false, msg: "Task not found" });
    }

    res.status(200).json({
      success: true,
      task,
      message: "Task assigned successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ success: false, msg: "Task not found" });
    }

    // Only admin or the creator can delete the task
    if (req.user.role !== "ADMIN" && task.createdBy?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, msg: "Not authorized to delete this task" });
    }

    await Task.findByIdAndDelete(taskId);

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};


