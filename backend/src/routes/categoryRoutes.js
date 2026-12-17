import express from "express";
import {
  listCategories,
  createCategory,
  updateCategory,
} from "../controllers/categoryController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  createCategorySchema,
  updateCategorySchema,
  listCategoriesSchema,
} from "../validation/categorySchemas.js";

const router = express.Router();
const adminOnly = restrictTo("super_admin", "admin");

router.use(protect);

router.get("/", validate(listCategoriesSchema), listCategories);
router.post("/", adminOnly, validate(createCategorySchema), createCategory);
router.patch("/:id", adminOnly, validate(updateCategorySchema), updateCategory);

export default router;
