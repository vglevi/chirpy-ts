import { Request, Response } from "express";
import { getUser } from "../db/queries/users.js";
import { BadRequestError, UnauthorizedError } from "./errors.js";
import { checkPasswordHash, makeJWT } from "../auth.js";
import { UserResponse } from "../db/schema.js";
import { config } from "../config.js";

export async function handlerLogin(req: Request, res: Response) {
  type parameters = {
    password: string;
    email: string;
    expiresInSeconds?: number;
  };

  const params: parameters = req.body;

  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required field");
  }

  if (!params["expiresInSeconds"] || params.expiresInSeconds > 3600) {
    params["expiresInSeconds"] = 3600;
  }

  const user = await getUser(params.email);

  if (!user) {
    throw new UnauthorizedError("incorrect email or password");
  }

  const matching = await checkPasswordHash(
    params.password,
    user.hashedPassword,
  );

  if (!matching) {
    throw new UnauthorizedError("incorrect email or password");
  }

  res.header("Content-Type", "application/json");
  res.status(200).send(
    JSON.stringify({
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      token: makeJWT(user.id, params.expiresInSeconds, config.api.secret),
    } satisfies UserResponse & { token: string }),
  );
}
