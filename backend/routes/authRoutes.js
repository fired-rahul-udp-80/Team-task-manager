const router = require("express").Router();
const auth = require("../controllers/authController");
const { authMiddleware } = require("../middleware/authMiddleware");

router.post("/signup", auth.signup);
router.post("/login", auth.login);
router.post("/logout", auth.logout);
router.get("/me", authMiddleware, auth.getProfile);

module.exports = router;
