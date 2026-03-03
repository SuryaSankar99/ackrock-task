import { Router } from "express";
import { db } from "../config/db";
import { authenticate } from "../middlewares/auth.middleware";
import { checkPermission } from "../middlewares/permission.middleware";
import { AuthRequest } from "../middlewares/auth.middleware";

const router = Router();

router.post(
  "/",
  authenticate,
  checkPermission("can_create"),
  async (req: AuthRequest, res) => {
    try {
      const { title, content } = req.body;

      const article = await db("articles")
        .insert({
          title,
          content,
          created_by: req.user.userId,
        })
        .returning("*");

      res.json(article[0]);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

router.get(
  "/",
  authenticate,
  checkPermission("can_read"),
  async (req, res) => {
    try {
      const articles = await db("articles").select("*");
      res.json(articles);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

router.put(
  "/:id",
  authenticate,
  checkPermission("can_update"),
  async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { title, content } = req.body;

      const updated = await db("articles")
        .where({ id })
        .update({ title, content })
        .returning("*");

      if (!updated.length) {
        return res.status(404).json({ message: "Article not found" });
      }

      res.json(updated[0]);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);


router.delete(
  "/:id",
  authenticate,
  checkPermission("can_delete"),
  async (req, res) => {
    try {
      const { id } = req.params;

      const deleted = await db("articles")
        .where({ id })
        .del()
        .returning("*");

      if (!deleted.length) {
        return res.status(404).json({ message: "Article not found" });
      }

      res.json({ message: "Article deleted" });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;