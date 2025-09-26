const express = require("express");
const { userController } = require("../controllers");
const { authenticate, authorize } = require("../middlewares/auth");
const { validate } = require("../middlewares/validation");
const { schemas } = require("../utils/validation");
const Joi = require("joi");

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// User profile routes (accessible by authenticated users)
router.put(
  "/profile",
  validate(schemas.updateProfile),
  userController.updateProfile
);

// Admin only routes
router.use(authorize("admin"));

// Get all users with pagination and filtering
router.get("/", userController.getAllUsers);

// User management routes
router.get(
  "/:id",
  validate(Joi.object({ id: Joi.number().integer().positive().required() })),
  userController.getUserById
);

router.put(
  "/:id",
  validate(Joi.object({ id: Joi.number().integer().positive().required() })),
  validate(
    Joi.object({
      firstName: Joi.string().min(2).max(50),
      lastName: Joi.string().min(2).max(50),
      email: Joi.string().email(),
      role: Joi.string().valid("admin", "user"),
    })
  ),
  userController.updateUser
);

router.delete(
  "/:id",
  validate(Joi.object({ id: Joi.number().integer().positive().required() })),
  userController.deleteUser
);

router.patch(
  "/:id/toggle-status",
  validate(Joi.object({ id: Joi.number().integer().positive().required() })),
  userController.toggleUserStatus
);

module.exports = router;
