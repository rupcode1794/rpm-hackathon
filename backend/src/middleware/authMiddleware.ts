import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import type { TokenPayload } from "../types/jwtType.js";


const protect = (req: Request, res: Response, next: NextFunction): void => {
  const token = req.cookies.jwt;
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error("Missing JWT_SECRET")
  }
  if (!token) {
    res.status(401).json({ message: "Not authorised, no token" });
    return;
  }
  try {
    const decoded = jwt.verify(token, secret) as TokenPayload;
    req.user = { userId: decoded.userId };
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" })
    return
  }
};

export { protect };
