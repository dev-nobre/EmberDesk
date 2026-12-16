import express from "express";
import {
  registerCompany,
  login,
  getMe,
  changePassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} from "../validation/authSchemas.js";

const router = express.Router();

router.post("/register", validate(registerSchema), registerCompany);
router.post("/login", validate(loginSchema), login);
router.get("/me", protect, getMe);
router.patch(
  "/password",
  protect,
  validate(changePasswordSchema),
  changePassword,
);

export default router;
