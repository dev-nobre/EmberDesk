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
import { validate } from "../middleware/validate.js";
import {
  createCustomerSchema,
  updateCustomerSchema,
  customerIdSchema,
  assignAgentSchema,
} from "../validation/customerSchemas.js";

const router = express.Router();
const adminOnly = restrictTo("super_admin", "admin");

router.use(protect);

router.get("/", listCustomers);
router.get("/:id", validate(customerIdSchema), getCustomer);
router.post("/", adminOnly, validate(createCustomerSchema), createCustomer);
router.patch("/:id", adminOnly, validate(updateCustomerSchema), updateCustomer);
router.post(
  "/:id/assign",
  adminOnly,
  validate(assignAgentSchema),
  assignAgentToCustomer,
);
router.post(
  "/:id/unassign",
  adminOnly,
  validate(assignAgentSchema),
  removeAgentFromCustomer,
);

export default router;
