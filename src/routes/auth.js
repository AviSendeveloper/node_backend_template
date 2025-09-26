const express = require("express");
const { authController } = require("../controllers");
const { authenticate } = require("../middlewares/auth");
const { validate } = require("../middlewares/validation");
const { schemas } = require("../utils/validation");

const router = express.Router();

// Public routes
router.post("/register", validate(schemas.register), authController.register);
router.post("/login", validate(schemas.login), authController.login);
router.post("/refresh-token", authController.refreshToken);

// Protected routes
router.use(authenticate); // All routes below this middleware require authentication

router.post("/logout", authController.logout);
router.get("/profile", authController.getProfile);
router.put(
  "/change-password",
  validate(schemas.changePassword),
  authController.changePassword
);

module.exports = router;
