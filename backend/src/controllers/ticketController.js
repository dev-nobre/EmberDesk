import Ticket from "../models/Ticket.js";
import Customer from "../models/Customer.js";
import Asset from "../models/Asset.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import { nextSequence } from "../models/Counter.js";
import { canAccessCustomer, scopedFilter } from "../utils/scope.js";
import { buildSearchText, searchFilter } from "../utils/ticketSearch.js";

const STATUSES = ["open", "in_progress", "resolved"];

const categoryPopulate = {
  path: "category",
  select: "name color parent",
  populate: { path: "parent", select: "name color" },
};

const notFound = (res) =>
  res.status(404).json({ message: "Chamado não encontrado" });

const findScopedTicket = (req, extra = {}) =>
  Ticket.findOne({
    _id: req.params.id,
    ...scopedFilter(req.user),
    ...extra,
  });

const populateDetail = (ticket) =>
  ticket.populate([
    { path: "createdBy", select: "name email role" },
    { path: "assignedTo", select: "name email role" },
    { path: "customer", select: "name email" },
    { path: "asset", select: "name type serialNumber" },
    { path: "comments.author", select: "name email role" },
    categoryPopulate,
  ]);

const findCategory = (company, id) =>
  Category.findOne({ _id: id, company, active: true });

// An agent can only take tickets from customers linked to them.
const isEligibleAssignee = async (company, userId, customerId) => {
  const user = await User.findOne({ _id: userId, company, active: true });
  return Boolean(user) && canAccessCustomer(user, customerId);
};

const markFirstResponse = (ticket) => {
  if (!ticket.firstResponseAt) ticket.firstResponseAt = new Date();
};

const applyStatus = (ticket, status) => {
  if (status === ticket.status) return;
  if (status !== "open") markFirstResponse(ticket);

  if (status === "resolved") {
    ticket.resolvedAt = new Date();
  } else if (ticket.status === "resolved") {
    // Reopening: the previous resolution and its rating no longer apply.
    ticket.resolvedAt = null;
    ticket.rating = { score: null, comment: null };
  }

  ticket.status = status;
};

const categoryIds = async (company, id) => {
  const categories = await Category.find(
    { company, $or: [{ _id: id }, { parent: id }] },
    "_id",
  );
  return categories.map((category) => category._id);
};

const listFilter = async (req) => {
  const { customer, priority, category, assignedTo, q } = req.query;
  const company = req.user.company._id;

  const filter = { ...scopedFilter(req.user, "customer", customer) };
  if (priority) filter.priority = priority;
  if (category) filter.category = { $in: await categoryIds(company, category) };
  if (assignedTo === "me") filter.assignedTo = req.user._id;
  else if (assignedTo === "none") filter.assignedTo = null;
  else if (assignedTo) filter.assignedTo = assignedTo;

  return { ...filter, ...searchFilter(q ?? "") };
};

const countByStatus = async (filter) => {
  const groups = await Ticket.aggregate([
    { $match: filter },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const group of groups) counts[group._id] = group.count;
  counts.all = STATUSES.reduce((total, status) => total + counts[status], 0);
  return counts;
};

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

    const selectedCategory = category
      ? await findCategory(company, category)
      : null;
    if (category && !selectedCategory) {
      return res.status(400).json({ message: "Categoria inválida" });
    }

    const ticket = new Ticket({
      title,
      description,
      priority: priority ?? selectedCategory?.defaultPriority,
      category: selectedCategory?._id ?? null,
      customer,
      asset: asset || null,
      company,
      createdBy: req.user._id,
      number: await nextSequence(company, "ticket"),
    });
    ticket.searchText = await buildSearchText(ticket);
    await ticket.save();

    await populateDetail(ticket);
    res.status(201).json(ticket);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const listTickets = async (req, res) => {
  try {
    const { status, page, limit } = req.query;

    const baseFilter = await listFilter(req);
    const filter = status ? { ...baseFilter, status } : baseFilter;

    const [tickets, total, counts] = await Promise.all([
      Ticket.find(filter)
        .populate("createdBy", "name email")
        .populate("assignedTo", "name email")
        .populate("customer", "name")
        .populate(categoryPopulate)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Ticket.countDocuments(filter),
      countByStatus(baseFilter),
    ]);

    res.json({
      tickets,
      total,
      page,
      pages: Math.ceil(total / limit),
      counts,
    });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const getTicket = async (req, res) => {
  try {
    const ticket = await findScopedTicket(req);
    if (!ticket) return notFound(res);

    await populateDetail(ticket);
    res.json(ticket);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const updateTicket = async (req, res) => {
  try {
    const { status, priority, category, assignedTo, title, description } =
      req.body;
    const company = req.user.company._id;

    const ticket = await findScopedTicket(req).select("+searchText");
    if (!ticket) return notFound(res);

    if (
      assignedTo &&
      !(await isEligibleAssignee(company, assignedTo, ticket.customer))
    ) {
      return res.status(400).json({ message: "Responsável inválido" });
    }

    if (category && !(await findCategory(company, category))) {
      return res.status(400).json({ message: "Categoria inválida" });
    }

    if (title !== undefined) ticket.title = title;
    if (description !== undefined) ticket.description = description;
    if (priority !== undefined) ticket.priority = priority;
    if (category !== undefined) ticket.category = category;
    if (assignedTo !== undefined) ticket.assignedTo = assignedTo;
    if (status !== undefined) applyStatus(ticket, status);

    if (title || description || category !== undefined) {
      ticket.searchText = await buildSearchText(ticket);
    }

    await ticket.save();
    await populateDetail(ticket);
    res.json(ticket);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const assumeTicket = async (req, res) => {
  try {
    const ticket = await findScopedTicket(req);
    if (!ticket) return notFound(res);

    if (ticket.status === "resolved") {
      return res
        .status(400)
        .json({ message: "Reabra o chamado antes de assumi-lo" });
    }

    ticket.assignedTo = req.user._id;
    applyStatus(ticket, "in_progress");
    markFirstResponse(ticket);

    await ticket.save();
    await populateDetail(ticket);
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
    if (!ticket.createdBy.equals(req.user._id)) markFirstResponse(ticket);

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
