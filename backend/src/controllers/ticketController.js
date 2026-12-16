import Ticket from "../models/Ticket.js";
import Customer from "../models/Customer.js";
import Asset from "../models/Asset.js";
import User from "../models/User.js";
import { canAccessCustomer, scopedFilter } from "../utils/scope.js";

const notFound = (res) =>
  res.status(404).json({ message: "Chamado não encontrado" });

const findScopedTicket = (req, extra = {}) =>
  Ticket.findOne({
    _id: req.params.id,
    ...scopedFilter(req.user),
    ...extra,
  });

export const createTicket = async (req, res) => {
  try {
    const { title, description, priority, category, customer, asset } =
      req.body;
    const company = req.user.company._id;

    const customerExists =
      canAccessCustomer(req.user, customer) &&
      (await Customer.exists({ _id: customer, company, active: true }));
    if (!customerExists) {
      return res.status(404).json({ message: "Cliente não encontrado" });
    }

    if (asset && !(await Asset.exists({ _id: asset, company, customer }))) {
      return res
        .status(400)
        .json({ message: "Ativo não pertence a este cliente" });
    }

    const ticket = await Ticket.create({
      title,
      description,
      priority,
      category,
      customer,
      asset: asset || null,
      company,
      createdBy: req.user._id,
    });

    await ticket.populate("createdBy", "name email role");
    await ticket.populate("customer", "name email");

    res.status(201).json(ticket);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const listTickets = async (req, res) => {
  try {
    const { status, priority, customer, page, limit } = req.query;

    const filter = scopedFilter(req.user, "customer", customer);
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const [tickets, total] = await Promise.all([
      Ticket.find(filter)
        .populate("createdBy", "name email")
        .populate("assignedTo", "name email")
        .populate("customer", "name")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Ticket.countDocuments(filter),
    ]);

    res.json({ tickets, total, page, pages: Math.ceil(total / limit) });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const getTicket = async (req, res) => {
  try {
    const ticket = await findScopedTicket(req)
      .populate("createdBy", "name email role")
      .populate("assignedTo", "name email role")
      .populate("customer", "name email")
      .populate("asset", "name type serialNumber")
      .populate("comments.author", "name email role");

    if (!ticket) return notFound(res);

    res.json(ticket);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const updateTicket = async (req, res) => {
  try {
    const { status, priority, category, assignedTo, title, description } =
      req.body;

    const ticket = await findScopedTicket(req);
    if (!ticket) return notFound(res);

    if (assignedTo) {
      const assigneeExists = await User.exists({
        _id: assignedTo,
        company: req.user.company._id,
        active: true,
      });
      if (!assigneeExists) {
        return res.status(400).json({ message: "Responsável inválido" });
      }
    }

    if (title !== undefined) ticket.title = title;
    if (description !== undefined) ticket.description = description;
    if (status !== undefined) ticket.status = status;
    if (priority !== undefined) ticket.priority = priority;
    if (category !== undefined) ticket.category = category;
    if (assignedTo !== undefined) ticket.assignedTo = assignedTo;

    await ticket.save();
    await ticket.populate("createdBy", "name email role");
    await ticket.populate("assignedTo", "name email role");
    await ticket.populate("customer", "name email");

    res.json(ticket);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const rateTicket = async (req, res) => {
  try {
    const { score, comment } = req.body;

    const ticket = await findScopedTicket(req, { status: "resolved" });
    if (!ticket) {
      return res
        .status(404)
        .json({ message: "Chamado não encontrado ou não finalizado" });
    }

    ticket.rating = { score, comment: comment || null };
    await ticket.save();

    res.json({ message: "Avaliação registrada", rating: ticket.rating });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const addComment = async (req, res) => {
  try {
    const ticket = await findScopedTicket(req);
    if (!ticket) return notFound(res);

    ticket.comments.push({ author: req.user._id, body: req.body.body });
    await ticket.save();
    await ticket.populate("comments.author", "name email role");

    res.status(201).json(ticket.comments[ticket.comments.length - 1]);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const deleteTicket = async (req, res) => {
  try {
    const ticket = await findScopedTicket(req);
    if (!ticket) return notFound(res);

    await ticket.deleteOne();
    res.json({ message: "Chamado removido com sucesso" });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
