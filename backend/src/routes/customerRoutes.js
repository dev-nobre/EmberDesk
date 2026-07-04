import express from "express";
import {
  createCustomer,
  listCustomers,
  getCustomer,
  updateCustomer,
  assignAgentToCustomer,
  removeAgentFromCustomer,
} from "../controllers/customerController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", listCustomers);
router.get("/:id", getCustomer);
router.post("/", restrictTo("super_admin", "admin"), createCustomer);
router.patch("/:id", restrictTo("super_admin", "admin"), updateCustomer);
router.post(
  "/:id/assign",
  restrictTo("super_admin", "admin"),
  assignAgentToCustomer,
);
router.post(
  "/:id/unassign",
  restrictTo("super_admin", "admin"),
  removeAgentFromCustomer,
);

export default router;
