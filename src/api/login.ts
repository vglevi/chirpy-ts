import { Request, Response } from "express";
import { getUser } from "../db/queries/users.js";
import { BadRequestError, UnauthorizedError } from "./errors.js";
import { checkPasswordHash, makeJWT, makeRefreshToken } from "../auth.js";
import { UserResponse } from "../db/schema.js";
import { config } from "../config.js";
import { createRefreshToken } from "../db/queries/refresh-tokens.js";

export async function handlerLogin(req: Request, res: Response) {
  type parameters = {
    password: string;
    email: string;
  };

  const params: parameters = req.body;

  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required field");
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

  const accessToken = makeJWT(user.id, 3600, config.api.secret);
  const refreshToken = await createRefreshToken({
    token: makeRefreshToken(),
    expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    userId: user.id,
  });
  if (!refreshToken) {
    throw new UnauthorizedError("couldn't save refresh token");
  }

  res.header("Content-Type", "application/json");
  res.status(200).send(
    JSON.stringify({
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      isChirpyRed: user.isChirpyRed,
      token: accessToken,
      refreshToken: refreshToken.token,
    } satisfies UserResponse & { token: string; refreshToken: string }),
  );
}
