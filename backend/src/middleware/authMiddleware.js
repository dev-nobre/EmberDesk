import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { readSessionToken } from "../utils/session.js";

const unauthorized = (res, message = "Não autorizado") =>
  res.status(401).json({ message });

export const protect = async (req, res, next) => {
  const token = readSessionToken(req);
  if (!token) return unauthorized(res, "Não autorizado, sessão ausente");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return unauthorized(res, "Não autorizado, sessão inválida");
  }

  try {
    const user = await User.findById(decoded.id)
      .select("-password")
      .populate("company", "name slug active timezone");

    const sessionIsValid =
      user &&
      user.active &&
      user.company?.active &&
      user.tokenVersion === decoded.v;
    if (!sessionIsValid) return unauthorized(res, "Sessão inválida");

    req.user = user;
    req.sessionRemember = decoded.r === true;
    next();
  } catch (error) {
    next(error);
  }
};

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Acesso negado" });
    }
    next();
  };
};
