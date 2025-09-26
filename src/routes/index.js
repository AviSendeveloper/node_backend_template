const express = require("express");
const authRoutes = require("./auth");
const userRoutes = require("./users");

const router = express.Router();

// API Routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);

// API Info route
router.get("/", (req, res) => {
  res.json({
    name: "Node.js Universal API",
    version: "1.0.0",
    description: "RESTful API with authentication, user management, and more",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      health: "/health",
    },
  });
});

module.exports = router;
