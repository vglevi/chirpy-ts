import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewUser, users } from "../schema.js";

export async function createUser(user: NewUser) {
  const [result] = await db
    .insert(users)
    .values(user)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function resetUsers() {
  const res = await db.delete(users);
  if (res) {
    return "Users table reset were successful!";
  }
  return "Couldn't reset users table";
}

export async function getUser(email: string) {
  const [result] = await db.select().from(users).where(eq(users.email, email));
  return result;
}

export async function changeUserCredentials(
  userId: string,
  password: string,
  email: string,
) {
  const [result] = await db
    .update(users)
    .set({ hashedPassword: password, email: email })
    .where(eq(users.id, userId))
    .returning();
  return result;
}

export async function upgradeUser(userId: string) {
  const [result] = await db
    .update(users)
    .set({ isChirpyRed: true })
    .where(eq(users.id, userId))
    .returning();
  return result;
}
