const router = require("express").Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const task = require("../controllers/taskController");

router.get("/list", authMiddleware, task.getTasks);
router.get("/unassigned", authMiddleware, task.getUnassignedTasks);
router.post("/create-task", authMiddleware, task.createTask);
router.put("/assign", authMiddleware, task.assignTask);
router.put("/update-task-status", authMiddleware, task.updateTaskStatus);
router.delete("/:taskId", authMiddleware, task.deleteTask);

module.exports = router;
