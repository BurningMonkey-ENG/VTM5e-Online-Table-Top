import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/database/schema.ts",
  out: "./src/database/migrations",
  // Some hosts put a pool in front of the database, and changing tables needs the direct address.
  dbCredentials: { url: process.env.DATABASE_DIRECT_URL || process.env.DATABASE_URL || "" },
});
