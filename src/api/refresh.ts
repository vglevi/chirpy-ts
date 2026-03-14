import { Request, Response } from "express";
import { getBearerToken, makeJWT } from "../auth.js";
import {
  getRefreshToken,
  revokeRefreshToken,
} from "../db/queries/refresh-tokens.js";
import { UnauthorizedError } from "./errors.js";
import { config } from "../config.js";

export async function handlerRevoke(req: Request, res: Response) {
  const refreshToken = getBearerToken(req);
  await revokeRefreshToken(refreshToken);
  res.status(204).send();
}

export async function handlerRefresh(req: Request, res: Response) {
  const refreshToken = await getRefreshToken(getBearerToken(req));

  if (!refreshToken) {
    throw new UnauthorizedError("Invalid refresh token");
  }

  res.header("Content-Type", "application/json");
  res.status(200).send(
    JSON.stringify({
      token: makeJWT(refreshToken.userId, 3600, config.api.secret),
    }),
  );
}
