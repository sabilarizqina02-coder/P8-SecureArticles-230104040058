const router = require("express").Router();
const validate = require("../middlewares/validate.middleware");

const {
  registerSchema,
  loginSchema,
  refreshSchema,
} = require("../utils/auth.validation");

const AuthController = require("../controllers/auth.controller");
const verifyToken = require("../middlewares/auth.middleware");

// ======================
// AUTH ROUTES
// ======================

// Register user baru
router.post("/register", validate(registerSchema), AuthController.register);

// Login → return access token + refresh token
router.post("/login", validate(loginSchema), AuthController.login);

// Refresh token
router.post("/refresh", validate(refreshSchema), AuthController.refresh);

// Logout (hapus refresh token)
router.post("/logout", verifyToken, AuthController.logout);

// Get user saat ini (berdasarkan JWT)
router.get("/me", verifyToken, AuthController.me);

module.exports = router;
