import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { createInterface } from "node:readline/promises";
import { randomBytes } from "node:crypto";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const name = await rl.question("Admin name: ");
const email = (await rl.question("Admin email: ")).trim().toLowerCase();
const password = await rl.question("Password (min 12 chars): ");
rl.close();

if (password.length < 12) {
  console.error("Password must be at least 12 characters.");
  process.exit(1);
}

const prisma = new PrismaClient();
try {
 const passwordHash = await bcrypt.hash(password, 10);
  const pinHash = await bcrypt.hash(randomBytes(32).toString("hex"), 10); // unusable PIN

  const admin = await prisma.user.create({
    data: {
      displayName: name,
      legalName: name,
      email,
      passwordHash,
      pinHash,
      role: "ADMIN",
      status: "ACTIVE",
    },
    select: { id: true, email: true, role: true, status: true },
  });
  console.log("Created admin:", admin);
} finally {
  await prisma.$disconnect();
}