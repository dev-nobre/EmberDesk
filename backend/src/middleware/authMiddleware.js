import jwt from "jsonwebtoken";
import User from "../models/User.js";

const unauthorized = (res, message = "Não autorizado") =>
  res.status(401).json({ message });

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return unauthorized(res, "Não autorizado, token ausente");
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
  } catch {
    return unauthorized(res, "Não autorizado, token inválido");
  }

  try {
    const user = await User.findById(decoded.id)
      .select("-password")
      .populate("company", "name slug active");

    const sessionIsValid =
      user &&
      user.active &&
      user.company?.active &&
      user.tokenVersion === decoded.v;
    if (!sessionIsValid) return unauthorized(res, "Sessão inválida");

    req.user = user;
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
