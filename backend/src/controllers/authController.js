import bcrypt from "bcryptjs";
import User, { PASSWORD_HASH_COST } from "../models/User.js";
import Company from "../models/Company.js";
import Category from "../models/Category.js";
import { startSession, endSession } from "../utils/session.js";
import { seedCategories } from "../seed/seedCategories.js";

// Compared against when the e-mail does not exist, so the response time does not reveal registered accounts.
const DUMMY_HASH = bcrypt.hashSync(
  "dummy-password-for-timing",
  PASSWORD_HASH_COST,
);

const toSlug = (name) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

const profile = (user, company) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  company: {
    _id: company._id,
    name: company.name,
    slug: company.slug,
    timezone: company.timezone,
  },
});

export const registerCompany = async (req, res) => {
  if (process.env.ALLOW_COMPANY_REGISTRATION !== "true") {
    return res.status(403).json({ message: "Cadastro de empresas desativado" });
  }

  try {
    const { companyName, name, email, password } = req.body;
    const slug = toSlug(companyName);

    if (await Company.exists({ slug })) {
      return res.status(400).json({ message: "Empresa já cadastrada" });
    }

    if (await User.exists({ email })) {
      return res.status(400).json({ message: "E-mail já cadastrado" });
    }

    const company = await Company.create({ name: companyName, slug });

    let user;
    try {
      user = await User.create({
        name,
        email,
        password,
        role: "super_admin",
        company: company._id,
      });
      await seedCategories(company._id);
    } catch (error) {
      await Promise.all([
        company.deleteOne(),
        User.deleteMany({ company: company._id }),
        Category.deleteMany({ company: company._id }),
      ]);
      throw error;
    }

    startSession(res, user, false);
    res.status(201).json(profile(user, company));
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, remember } = req.body;

    const user = await User.findOne({ email, active: true }).populate(
      "company",
      "name slug active timezone",
    );

    const isMatch = user
      ? await user.comparePassword(password)
      : await bcrypt.compare(password, DUMMY_HASH);

    if (!user || !isMatch || !user.company?.active) {
      return res.status(401).json({ message: "Credenciais inválidas" });
    }

    startSession(res, user, remember === true);
    res.json(profile(user, user.company));
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const getMe = async (req, res) => {
  const { _id, name, email, role, company, customers } = req.user;
  res.json({ _id, name, email, role, company, customers });
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ message: "Senha atual incorreta" });
    }

    user.password = newPassword;
    user.revokeSessions();
    await user.save();

    startSession(res, user, req.sessionRemember);
    res.json(profile(user, req.user.company));
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const logout = (req, res) => {
  endSession(res);
  res.json({ message: "Sessão encerrada" });
};
