import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

export const checkPermission = (permission: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user?.permissions?.[permission]) {
      return res.status(403).json({ message: "Access denied" });
    }

    next();
  };
};