import Ticket from "../models/Ticket.js";
import { scopedFilter } from "../utils/scope.js";
import { startOfDay } from "../utils/timezone.js";

const MINUTE = 60 * 1000;

const count = (filter) => Ticket.countDocuments(filter);

const averageFirstResponse = async (filter) => {
  const [result] = await Ticket.aggregate([
    { $match: { ...filter, firstResponseAt: { $ne: null } } },
    {
      $group: {
        _id: null,
        average: { $avg: { $subtract: ["$firstResponseAt", "$createdAt"] } },
      },
    },
  ]);
  return result ? Math.round(result.average / MINUTE) : null;
};

export const getTicketStats = async (req, res) => {
  try {
    const scope = scopedFilter(req.user);
    const pending = { ...scope, status: { $ne: "resolved" } };
    const today = startOfDay(
      new Date(),
      req.user.company.timezone ?? "America/Sao_Paulo",
    );

    const [
      open,
      inProgress,
      resolved,
      resolvedToday,
      unassigned,
      mine,
      critical,
      firstResponseMinutes,
    ] = await Promise.all([
      count({ ...scope, status: "open" }),
      count({ ...scope, status: "in_progress" }),
      count({ ...scope, status: "resolved" }),
      count({ ...scope, status: "resolved", resolvedAt: { $gte: today } }),
      count({ ...pending, assignedTo: null }),
      count({ ...pending, assignedTo: req.user._id }),
      count({ ...pending, priority: "critical" }),
      averageFirstResponse(scope),
    ]);

    res.json({
      total: open + inProgress + resolved,
      open,
      in_progress: inProgress,
      resolved,
      resolvedToday,
      unassigned,
      mine,
      critical,
      firstResponseMinutes,
    });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
