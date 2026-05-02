const express = require("express");
const app = express();
const cors = require("cors");

require("dotenv").config();
const PORT = process.env.PORT || 4000;


app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://team-task-manager-five-kappa.vercel.app"
    ],
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const userRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const userManagementRoutes = require("./routes/userRoutes");

app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/project", projectRoutes);
app.use("/api/v1/task", taskRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/user", userManagementRoutes);


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});


require("./config/database").connect();
