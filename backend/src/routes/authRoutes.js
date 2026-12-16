import express from "express";
import {
  registerCompany,
  login,
  getMe,
  changePassword,
  logout,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { loginLimiter, registerLimiter } from "../middleware/rateLimits.js";
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} from "../validation/authSchemas.js";

const router = express.Router();

router.post(
  "/register",
  registerLimiter,
  validate(registerSchema),
  registerCompany,
);
router.post("/login", loginLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", protect, getMe);
router.patch(
  "/password",
  protect,
  validate(changePasswordSchema),
  changePassword,
);

export default router;
