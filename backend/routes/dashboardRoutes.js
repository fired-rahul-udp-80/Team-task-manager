const router = require("express").Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const dashboard = require("../controllers/dashboardController");

router.get("/dashboard", authMiddleware, dashboard.getDashboard);

module.exports = router;
