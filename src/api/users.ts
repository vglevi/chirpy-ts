import { Request, Response } from "express";
import { createUser } from "../db/queries/users.js";
import { BadRequestError } from "./errors.js";
import { hashPassword } from "../auth.js";
import { NewUser, UserResponse } from "../db/schema.js";

export async function handlerCreateUser(req: Request, res: Response) {
  type parameters = { email: string; password: string };

  const params: parameters = req.body;

  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required fields");
  }

  const userBody: NewUser = {
    email: params.email,
    hashedPassword: await hashPassword(params.password),
  };

  const user = await createUser(userBody);

  if (!user) {
    throw new Error("Couldn't create user");
  }

  res.header("Content-Type", "application/json");
  res.status(201).send(JSON.stringify(user as UserResponse));
}
