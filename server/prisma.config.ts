// Prisma CLI config, used by `npx prisma migrate dev`, `npx prisma db seed`, `npx prisma studio`.
// Docs: https://www.prisma.io/docs/orm/reference/prisma-config-reference
import { fileURLToPath } from "node:url";

import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// The .env file lives in the repo root, one folder up.
config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
