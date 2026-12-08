import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const rand = (bytes = 32) => randomBytes(bytes).toString("hex");

function read(file) {
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, "utf8").split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
  );
}

function make(example, target, values) {
  if (existsSync(target)) return console.log(`keep   ${target}`);
  let s = readFileSync(example, "utf8");
  for (const [k, v] of Object.entries(values)) s = s.replace(new RegExp(`^${k}=.*$`, "m"), `${k}=${v}`);
  writeFileSync(target, s);
  console.log(`create ${target}`);
}

const backend = read("backend/.env");
const root = read(".env");
const dbPassword = root.DB_PASSWORD ?? backend.DATABASE_URL?.match(/^postgresql:\/\/[^:]+:([^@]+)@/)?.[1] ?? rand(16);
const adminEmail = root.SEED_ADMIN_EMAIL ?? backend.SEED_ADMIN_EMAIL ?? "admin@3riq.local";
const adminPassword = root.SEED_ADMIN_PASSWORD ?? backend.SEED_ADMIN_PASSWORD ?? rand(9);

make(".env.example", ".env", {
  DB_PASSWORD: dbPassword, JWT_SECRET: rand(), NEXTAUTH_SECRET: rand(), SEED_ADMIN_EMAIL: adminEmail, SEED_ADMIN_PASSWORD: adminPassword,
});
make("backend/.env.example", "backend/.env", {
  DATABASE_URL: `postgresql://threeriq:${dbPassword}@localhost:5432/threeriq?schema=public`,
  JWT_SECRET: rand(), SEED_ADMIN_EMAIL: adminEmail, SEED_ADMIN_PASSWORD: adminPassword,
});
make("frontend/.env.example", "frontend/.env.local", { NEXTAUTH_SECRET: rand() });
console.log("Admin login: SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD in .env");
