import jwt from "jsonwebtoken";

export const generateToken = (user, remember = false) =>
  jwt.sign(
    { id: user._id, v: user.tokenVersion, r: remember },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
