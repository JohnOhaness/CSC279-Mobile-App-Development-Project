import { PrismaClient } from "@prisma/client";

// One shared client for the whole API, so every route reuses the same connection pool.
const prisma = new PrismaClient();

export default prisma;
