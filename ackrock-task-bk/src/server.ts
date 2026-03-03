import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { db } from "./config/db";
import authRoutes from "./routes/auth.routes";
import articlesRoutes from "./routes/articles.routes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/articals", articlesRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await db.raw(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    const hasRoles = await db.schema.hasTable("roles");

    if (!hasRoles) {
      await db.schema.createTable("roles", (table) => {
        table.uuid("id").primary().defaultTo(db.raw("gen_random_uuid()"));
        table.string("name").unique().notNullable();
        table.boolean("can_create").defaultTo(false);
        table.boolean("can_read").defaultTo(false);
        table.boolean("can_update").defaultTo(false);
        table.boolean("can_delete").defaultTo(false);
        table.timestamps(true, true);
      });

      console.log("Roles table created");
    }

    const hasUsers = await db.schema.hasTable("users");

    if (!hasUsers) {
      await db.schema.createTable("users", (table) => {
        table.uuid("id").primary().defaultTo(db.raw("gen_random_uuid()"));
        table.string("name").notNullable();
        table.string("email").unique().notNullable();
        table.string("password").notNullable();
        table
          .uuid("role_id")
          .references("id")
          .inTable("roles")
          .onDelete("SET NULL");
        table.timestamps(true, true);
      });

      console.log("Users table created");
    }

    const hasArticles = await db.schema.hasTable("articles");

    if (!hasArticles) {
      await db.schema.createTable("articles", (table) => {
        table.uuid("id").primary().defaultTo(db.raw("gen_random_uuid()"));
        table.string("title").notNullable();
        table.text("content");
        table
          .uuid("created_by")
          .references("id")
          .inTable("users")
          .onDelete("CASCADE");
        table.timestamps(true, true);
      });

      console.log("Articles table created");
    }

    const roleCount = await db("roles").count("* as count").first();

    if (Number(roleCount?.count) === 0) {
      await db("roles").insert([
        {
          name: "admin",
          can_create: true,
          can_read: true,
          can_update: true,
          can_delete: true,
        },
        {
          name: "staff",
          can_create: true,
          can_read: true,
          can_update: false,
          can_delete: false,
        },
      ]);

      console.log("Roles Added");
    }

    const userCount = await db("users").count("* as count").first();

    if (Number(userCount?.count) === 0) {
      const hashedPassword = await bcrypt.hash("password123", 10);

      const adminRole = await db("roles")
        .where({ name: "admin" })
        .first();

      const staffRole = await db("roles")
        .where({ name: "staff" })
        .first();

      await db("users").insert([
        {
          name: "Admin",
          email: "admin@mail.com",
          password: hashedPassword,
          role_id: adminRole.id,
        },
        {
          name: "Staff",
          email: "staff@mail.com",
          password: hashedPassword,
          role_id: staffRole.id,
        },
      ]);

      console.log("Users inserted");
    }

    console.log("Database Ready");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Startup error:", error);
    process.exit(1);
  }
};

startServer();