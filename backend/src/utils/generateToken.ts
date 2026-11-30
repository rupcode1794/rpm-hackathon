import jwt from "jsonwebtoken";
import type { Response } from "express";
const TOKEN_LIFETIME_SECONDS = 7 * 24 * 60 * 60;
const generateToken = (res: Response, userId: string) => {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error("Missing SECRET")
  }
  const token = jwt.sign({ userId }, secret, {
    expiresIn: TOKEN_LIFETIME_SECONDS,
  });
  res.cookie("jwt", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: TOKEN_LIFETIME_SECONDS * 1000,
  });
};

export default generateToken;
