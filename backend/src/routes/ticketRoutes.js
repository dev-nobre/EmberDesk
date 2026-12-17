import express from "express";
import {
  createTicket,
  listTickets,
  getTicket,
  updateTicket,
  assumeTicket,
  rateTicket,
  addComment,
  deleteTicket,
} from "../controllers/ticketController.js";
import { getTicketStats } from "../controllers/ticketStatsController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  createTicketSchema,
  updateTicketSchema,
  ticketIdSchema,
  listTicketsSchema,
  rateTicketSchema,
  commentSchema,
} from "../validation/ticketSchemas.js";

const router = express.Router();

router.use(protect);

router.get("/", validate(listTicketsSchema), listTickets);
router.get("/stats", getTicketStats);
router.post("/", validate(createTicketSchema), createTicket);
router.get("/:id", validate(ticketIdSchema), getTicket);
router.patch("/:id", validate(updateTicketSchema), updateTicket);
router.post("/:id/assume", validate(ticketIdSchema), assumeTicket);
router.post("/:id/rate", validate(rateTicketSchema), rateTicket);
router.post("/:id/comments", validate(commentSchema), addComment);
router.delete(
  "/:id",
  restrictTo("super_admin", "admin"),
  validate(ticketIdSchema),
  deleteTicket,
);

export default router;
