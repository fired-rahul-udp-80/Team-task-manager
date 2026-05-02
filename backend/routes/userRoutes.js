const router = require("express").Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const userController = require("../controllers/userController");

router.get("/list", authMiddleware, userController.listNonAdminUsers);
router.get("/:userId/tasks", authMiddleware, userController.getUserTasks);

module.exports = router;
