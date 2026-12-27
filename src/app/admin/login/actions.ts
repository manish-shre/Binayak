"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession } from "@/lib/auth";
import { db } from "@/lib/db";

// Compared against when the email is unknown, so both cases take the same time.
const dummyHash = bcrypt.hash("not-a-real-password", 12);

export async function login(_prev: string | null, form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 190);
  const password = String(form.get("password") ?? "");

  const since = new Date(Date.now() - 15 * 60 * 1000);
  const failures = await db.loginAttempt.count({ where: { email, createdAt: { gt: since } } });
  if (failures >= 5) return "Too many attempts. Try again in 15 minutes.";

  const admin = await db.admin.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? (await dummyHash));
  if (!admin || !ok) {
    await db.loginAttempt.create({ data: { email } });
    return "Wrong email or password.";
  }

  await db.loginAttempt.deleteMany({ where: { OR: [{ email }, { createdAt: { lt: since } }] } });
  await createSession(admin.id);
  redirect("/admin");
}
