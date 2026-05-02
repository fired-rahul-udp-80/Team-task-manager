const Project = require("../models/Project");

exports.createProject = async (req, res) => {
  try {
    const project = await Project.create({
      ...req.body,
      owner: req.user.id,
      members: [req.user.id],
    });

    res.status(201).json({
      success: true,
      project,
      message: "Project created successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user.id },
        { members: req.user.id }
      ]
    })
      .populate("owner", "name email")
      .populate("members", "name email");

    res.status(200).json({
      success: true,
      projects,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { projectId, userId } = req.body;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ success: false, msg: "Project not found" });
    }

    if (!project.owner.equals(req.user.id)) {
      return res.status(403).json({ success: false, msg: "Only owner can add members" });
    }

    project.members.push(userId);
    await project.save();

    res.status(200).json({
      success: true,
      project,
      message: "Member added successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, msg: "Internal server error" });
  }
};
