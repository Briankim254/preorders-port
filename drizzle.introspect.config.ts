import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

config({ path: ".env.local" });

export default defineConfig({
  dialect: "mysql",
  out: "./drizzle-prod-introspection",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});