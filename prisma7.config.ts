// Prisma 7 configuration.
//
// The connection URL lives here rather than in the schema, which is the change
// Prisma made in version 7. It is read from the environment: locally from `.env`,
// on Vercel from the project's environment variables. It is never committed.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
