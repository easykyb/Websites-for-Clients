"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession, requireAdmin } from "@/lib/session";
import { loginSchema, passwordSchema, type LoginInput, type PasswordInput } from "@/lib/schemas";

// Simple in-memory throttle: 5 failed attempts per email per 15 minutes.
const failures = new Map<string, { count: number; until: number }>();
const WINDOW = 15 * 60 * 1000;

export async function login(input: LoginInput) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { error: "Enter your email and password" };
  const email = parsed.data.email.toLowerCase();

  const f = failures.get(email);
  if (f && f.count >= 5 && f.until > Date.now()) {
    return { error: "Too many attempts. Try again in 15 minutes." };
  }

  const user = await db.adminUser.findUnique({ where: { email } });
  const ok = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;
  if (!user || !ok) {
    const next = f && f.until > Date.now() ? f.count + 1 : 1;
    failures.set(email, { count: next, until: Date.now() + WINDOW });
    return { error: "Incorrect email or password" };
  }

  failures.delete(email);
  await createSession({ userId: user.id, email: user.email });
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePassword(input: PasswordInput) {
  const session = await requireAdmin();
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await db.adminUser.findUnique({ where: { id: session.userId } });
  if (!user || !(await bcrypt.compare(parsed.data.current, user.passwordHash))) {
    return { error: "Current password is incorrect" };
  }
  await db.adminUser.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.next, 12) } });
  return { ok: true };
}
