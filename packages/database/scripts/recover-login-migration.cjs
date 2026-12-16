/* eslint-disable @typescript-eslint/no-require-imports */
const { spawnSync } = require("node:child_process");
const { PrismaClient } = require("@prisma/client");

const migration = "20261116080000_staff_login";
const prisma = new PrismaClient();

async function state() {
  const rows = await prisma.$queryRawUnsafe(
    `SELECT "finished_at", "rolled_back_at" FROM "_prisma_migrations" WHERE "migration_name" = $1`,
    migration,
  );
  return rows[0];
}

async function main() {
  const current = await state();
  if (!current || current.finished_at || current.rolled_back_at) return;

  const result = spawnSync(process.execPath, [
    require.resolve("prisma/build/index.js"),
    "migrate",
    "resolve",
    "--rolled-back",
    migration,
    "--schema",
    "prisma/schema.prisma",
  ], { stdio: "inherit" });

  if (result.status !== 0) {
    const latest = await state();
    if (!latest?.rolled_back_at) process.exitCode = result.status || 1;
  }
}

main()
  .finally(() => prisma.$disconnect())
  .catch(error => {
    console.warn("Could not inspect the staff login migration; migration deployment will continue.", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
  });
