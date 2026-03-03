import { Router } from "express";
import { db } from "../config/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await db("users")
      .join("roles", "users.role_id", "roles.id")
      .select(
        "users.id",
        "users.name",
        "users.email",
        "users.password",
        "roles.name as role",
        "roles.can_create",
        "roles.can_read",
        "roles.can_update",
        "roles.can_delete"
      )
      .where("users.email", email)
      .first();

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        permissions: {
          can_create: user.can_create,
          can_read: user.can_read,
          can_update: user.can_update,
          can_delete: user.can_delete,
        },
      },
      process.env.JWT_SECRET as string,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        permissions: {
          can_create: user.can_create,
          can_read: user.can_read,
          can_update: user.can_update,
          can_delete: user.can_delete,
        },
      },
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;