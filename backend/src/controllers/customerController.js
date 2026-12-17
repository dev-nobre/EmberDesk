import Customer from "../models/Customer.js";
import User from "../models/User.js";
import Ticket from "../models/Ticket.js";
import { canAccessCustomer, isAdmin, scopedFilter } from "../utils/scope.js";
import { refreshTicketSearch } from "../utils/ticketSearch.js";

const customerNotFound = (res) =>
  res.status(404).json({ message: "Cliente não encontrado" });

const agentNotFound = (res) =>
  res.status(404).json({ message: "Agente não encontrado" });

const findCompanyCustomer = (req) =>
  Customer.findOne({ _id: req.params.id, company: req.user.company._id });

const findCompanyAgent = (req) =>
  User.findOne({
    _id: req.body.agentId,
    company: req.user.company._id,
    role: "agent",
  });

export const createCustomer = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    const customer = await Customer.create({
      name,
      email,
      phone,
      company: req.user.company._id,
    });

    res.status(201).json(customer);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

const openTicketsByCustomer = async (user) => {
  const groups = await Ticket.aggregate([
    { $match: { ...scopedFilter(user), status: { $ne: "resolved" } } },
    { $group: { _id: "$customer", count: { $sum: 1 } } },
  ]);
  return new Map(groups.map((group) => [group._id.toString(), group.count]));
};

export const listCustomers = async (req, res) => {
  try {
    const [customers, openTickets] = await Promise.all([
      Customer.find(scopedFilter(req.user, "_id")).sort({ createdAt: -1 }),
      openTicketsByCustomer(req.user),
    ]);

    res.json(
      customers.map((customer) => ({
        ...customer.toJSON(),
        openTickets: openTickets.get(customer._id.toString()) ?? 0,
      })),
    );
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const getCustomer = async (req, res) => {
  try {
    if (!canAccessCustomer(req.user, req.params.id)) {
      return customerNotFound(res);
    }

    const customer = await findCompanyCustomer(req);
    if (!customer) return customerNotFound(res);

    // Only admins see who else handles the customer.
    const agents = isAdmin(req.user)
      ? await User.find(
          {
            company: req.user.company._id,
            role: "agent",
            customers: customer._id,
          },
          "name email active",
        ).sort({ name: 1 })
      : undefined;

    res.json({ ...customer.toJSON(), agents });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { name, email, phone, active } = req.body;

    const customer = await findCompanyCustomer(req);
    if (!customer) return customerNotFound(res);

    if (name !== undefined) customer.name = name;
    if (email !== undefined) customer.email = email;
    if (phone !== undefined) customer.phone = phone;
    if (active !== undefined) customer.active = active;

    await customer.save();
    if (name !== undefined) {
      await refreshTicketSearch({ customer: customer._id });
    }

    res.json(customer);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const assignAgentToCustomer = async (req, res) => {
  try {
    const customer = await findCompanyCustomer(req);
    if (!customer) return customerNotFound(res);

    const agent = await findCompanyAgent(req);
    if (!agent) return agentNotFound(res);

    if (!agent.customers.some((id) => id.equals(customer._id))) {
      agent.customers.push(customer._id);
      await agent.save();
    }

    res.json({ message: "Agente vinculado ao cliente com sucesso" });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const removeAgentFromCustomer = async (req, res) => {
  try {
    const customer = await findCompanyCustomer(req);
    if (!customer) return customerNotFound(res);

    const agent = await findCompanyAgent(req);
    if (!agent) return agentNotFound(res);

    agent.customers = agent.customers.filter((id) => !id.equals(customer._id));
    await agent.save();

    res.json({ message: "Agente removido do cliente com sucesso" });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
