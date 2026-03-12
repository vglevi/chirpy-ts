import { Request, Response } from "express";
import { createUser } from "../db/queries/users.js";
import { BadRequestError } from "./errors.js";

export async function handlerCreateUser(req: Request, res: Response) {
  type parameters = { email: string };

  const params: parameters = req.body;

  if (!params.email) {
    throw new BadRequestError("Missing required fields");
  }

  const user = await createUser(params);

  if (!user) {
    throw new Error("Couldn't create user");
  }

  res.header("Content-Type", "application/json");
  res.status(201).send(JSON.stringify(user));
}
