import { Request, Response } from "express";
import {
  changeUserCredentials,
  createUser,
  getUser,
} from "../db/queries/users.js";
import { BadRequestError, UnauthorizedError } from "./errors.js";
import { getBearerToken, hashPassword, validateJWT } from "../auth.js";
import { NewUser, UserResponse } from "../db/schema.js";
import { config } from "../config.js";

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

export async function handlerUpdateUser(req: Request, res: Response) {
  const accessToken = getBearerToken(req);

  type parameters = { password: string; email: string };

  const params: parameters = req.body;

  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required fields");
  }

  if (!accessToken) {
    throw new UnauthorizedError("Malformed token");
  }

  const tokenUserId = validateJWT(accessToken, config.api.secret);
  const hashedPassword = await hashPassword(params.password);

  if (!hashedPassword) {
    throw new BadRequestError("couldn't create password");
  }

  const updatedUser = await changeUserCredentials(
    tokenUserId,
    hashedPassword,
    params.email,
  );

  if (!updatedUser) {
    throw new BadRequestError("couldn't change password");
  }

  res.header("Content-Type", "application/json");
  res.status(200).send(JSON.stringify(updatedUser as UserResponse));
}
