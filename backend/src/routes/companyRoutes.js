import express from "express";
import { getCompany, updateCompany } from "../controllers/companyController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { updateCompanySchema } from "../validation/companySchemas.js";

const router = express.Router();

router.use(protect);

router.get("/", getCompany);
router.patch(
  "/",
  restrictTo("super_admin"),
  validate(updateCompanySchema),
  updateCompany,
);

export default router;
