// Creates the owner account, or resets its password if the email already exists.
import { createInterface } from "node:readline/promises";
import bcrypt from "bcryptjs";
import { db } from "./client.mjs";

const prompt = createInterface({ input: process.stdin, output: process.stdout });
const email = (process.env.ADMIN_EMAIL ?? (await prompt.question("Admin email: "))).trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? (await prompt.question("Password (12+ characters): "));
prompt.close();

if (!email.includes("@") || password.length < 12) {
  console.error("Enter a valid email and a password of at least 12 characters.");
  process.exitCode = 1;
} else {
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await db.admin.upsert({ where: { email }, create: { email, passwordHash }, update: { passwordHash } });
  await db.session.deleteMany({ where: { adminId: admin.id } });
  console.log(`Admin ready: ${email}`);
}
await db.$disconnect();
