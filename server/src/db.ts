// The one Prisma client the whole server shares. Import it as:
//   import { prisma } from "../db.js";
// Docs: https://www.prisma.io/docs/orm/prisma-client/queries/crud
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "./generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
