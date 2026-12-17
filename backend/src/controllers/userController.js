import User from "../models/User.js";
import Customer from "../models/Customer.js";
import { refreshTicketSearch } from "../utils/ticketSearch.js";

const manageableRoles = {
  super_admin: ["admin", "agent"],
  admin: ["agent"],
  agent: [],
};

const canManage = (actor, target) =>
  !actor._id.equals(target._id) &&
  manageableRoles[actor.role].includes(target.role);

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  active: user.active,
  customers: user.customers,
});

const findCompanyUser = (req) =>
  User.findOne({ _id: req.params.id, company: req.user.company._id });

export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!manageableRoles[req.user.role].includes(role)) {
      return res
        .status(403)
        .json({ message: "Você não pode criar usuários com esse papel" });
    }

    if (await User.exists({ email })) {
      return res.status(400).json({ message: "E-mail já cadastrado" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      company: req.user.company._id,
    });

    res.status(201).json(publicUser(user));
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const listUsers = async (req, res) => {
  try {
    const users = await User.find({ company: req.user.company._id }).sort({
      createdAt: -1,
    });

    res.json(users.map(publicUser));
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { name, role, active, customers } = req.body;

    const target = await findCompanyUser(req);
    if (!target) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    if (!canManage(req.user, target)) {
      return res.status(403).json({ message: "Acesso negado" });
    }

    if (role !== undefined && !manageableRoles[req.user.role].includes(role)) {
      return res
        .status(403)
        .json({ message: "Você não pode atribuir esse papel" });
    }

    if (name !== undefined) target.name = name;
    if (role !== undefined) target.role = role;

    if (customers !== undefined) {
      const unique = [...new Set(customers)];
      const found = await Customer.countDocuments({
        _id: { $in: unique },
        company: req.user.company._id,
      });
      if (found !== unique.length) {
        return res.status(400).json({ message: "Cliente inválido" });
      }
      target.customers = unique;
    }
    if (active !== undefined) target.active = active;
    if (active === false) target.revokeSessions();

    await target.save();
    if (name !== undefined) {
      await refreshTicketSearch({ createdBy: target._id });
    }

    res.json(publicUser(target));
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const target = await findCompanyUser(req);
    if (!target) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    if (!canManage(req.user, target)) {
      return res.status(403).json({ message: "Acesso negado" });
    }

    target.active = false;
    target.revokeSessions();
    await target.save();

    res.json({ message: "Usuário desativado com sucesso" });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
