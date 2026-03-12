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
