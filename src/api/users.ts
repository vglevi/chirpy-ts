import { Request, Response } from "express";
import { createUser } from "../db/queries/users.js";

export async function handlerCreateUser(req: Request, res: Response) {
  type parameters = { email: string };

  const params: parameters = req.body;

  const user = await createUser(params);
  res.header("Content-Type", "application/json");
  res.status(201).send(JSON.stringify(user));
}
