import express from "express";
import {
  createUser,
  listUsers,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
} from "../validation/userSchemas.js";

const router = express.Router();

router.use(protect);
router.use(restrictTo("super_admin", "admin"));

router.get("/", listUsers);
router.post("/", validate(createUserSchema), createUser);
router.patch("/:id", validate(updateUserSchema), updateUser);
router.delete("/:id", validate(userIdSchema), deleteUser);

export default router;
