const router = require("express").Router();
const { authMiddleware, authorizeRoles } = require("../middleware/authMiddleware");
const project = require("../controllers/projectController");


router.get("/list", authMiddleware, project.getProjects);
router.post("/create-project", authMiddleware, authorizeRoles("ADMIN"), project.createProject);
router.post("/add-member", authMiddleware, authorizeRoles("ADMIN"), project.addMember);

module.exports = router;
