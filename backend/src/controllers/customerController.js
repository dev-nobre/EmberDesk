import Customer from "../models/Customer.js";
import User from "../models/User.js";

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
  } catch (error) {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const listCustomers = async (req, res) => {
  try {
    const filter = { company: req.user.company._id };

    if (req.user.role === "agent" && req.user.customers.length > 0) {
      filter._id = { $in: req.user.customers };
    }

    const customers = await Customer.find(filter).sort({ createdAt: -1 });

    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      _id: req.params.id,
      company: req.user.company._id,
    });

    if (!customer) {
      return res.status(404).json({ message: "Cliente não encontrado" });
    }

    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { name, email, phone, active } = req.body;

    const customer = await Customer.findOne({
      _id: req.params.id,
      company: req.user.company._id,
    });

    if (!customer) {
      return res.status(404).json({ message: "Cliente não encontrado" });
    }

    if (name !== undefined) customer.name = name;
    if (email !== undefined) customer.email = email;
    if (phone !== undefined) customer.phone = phone;
    if (active !== undefined) customer.active = active;

    await customer.save();

    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const assignAgentToCustomer = async (req, res) => {
  try {
    const { agentId } = req.body;

    const customer = await Customer.findOne({
      _id: req.params.id,
      company: req.user.company._id,
    });

    if (!customer) {
      return res.status(404).json({ message: "Cliente não encontrado" });
    }

    const agent = await User.findOne({
      _id: agentId,
      company: req.user.company._id,
    });

    if (!agent) {
      return res.status(404).json({ message: "Agente não encontrado" });
    }

    if (!agent.customers.includes(customer._id)) {
      agent.customers.push(customer._id);
      await agent.save();
    }

    res.json({ message: "Agente vinculado ao cliente com sucesso" });
  } catch (error) {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const removeAgentFromCustomer = async (req, res) => {
  try {
    const { agentId } = req.body;

    const agent = await User.findOne({
      _id: agentId,
      company: req.user.company._id,
    });

    if (!agent) {
      return res.status(404).json({ message: "Agente não encontrado" });
    }

    agent.customers = agent.customers.filter(
      (c) => c.toString() !== req.params.id,
    );

    await agent.save();

    res.json({ message: "Agente removido do cliente com sucesso" });
  } catch (error) {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
