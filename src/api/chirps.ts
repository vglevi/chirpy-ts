import { Request, Response } from "express";
import { BadRequestError, ForbiddenError, NotFoundError } from "./errors.js";
import {
  createChirp,
  deleteChirp,
  getChirp,
  getChirps,
} from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";

function getCleanedBody(body: string) {
  const badWords = ["kerfuffle", "sharbert", "fornax"];

  const cleanedWords: string[] = [];
  for (const word of body.split(" ")) {
    if (badWords.includes(word.toLowerCase())) {
      cleanedWords.push("****");
    } else {
      cleanedWords.push(word);
    }
  }
  return cleanedWords.join(" ");
}

export async function handlerPostChirp(req: Request, res: Response) {
  type parameters = { body: string };
  const params: parameters = req.body;

  const token = getBearerToken(req);
  const userId = validateJWT(token, config.api.secret);

  if (params.body.length > 140) {
    throw new BadRequestError("Chirp is too long. Max length is 140");
  }

  if (!params.body || !userId) {
    throw new BadRequestError("Missing required fields");
  }

  const cleaned = getCleanedBody(params.body);

  const chirp = await createChirp({ body: cleaned, userId: userId });

  if (!chirp) {
    throw new Error("Couldn't create chirp");
  }

  res.header("Content-Type", "application/json");
  res.status(201).send(JSON.stringify(chirp));
}

export async function handlerGetChirps(req: Request, res: Response) {
  let authorId: string = "";
  let authorIdQuery = req.query.authorId;
  if (typeof authorIdQuery === "string") {
    authorId = authorIdQuery;
  }

  let sort: string = "";
  let sortQuery = req.query.sort;
  if (typeof sortQuery === "string") {
    sort = sortQuery;
  }

  const chirps = await getChirps(authorId);

  res.header("Content-Type", "application/json");
  res
    .status(200)
    .send(JSON.stringify(sort === "desc" ? chirps.reverse() : chirps));
}

export async function handlerGetChirp(req: Request, res: Response) {
  const { chirpId } = req.params;

  if (typeof chirpId !== "string") {
    throw new BadRequestError("Invalid chirp ID");
  }

  const chirp = await getChirp(chirpId);

  if (!chirp) {
    throw new NotFoundError("Couldn't find chirp");
  }

  res.header("Content-Type", "application/json");
  res.status(200).send(JSON.stringify(chirp));
}

export async function handlerDeleteChirp(req: Request, res: Response) {
  const { chirpId } = req.params;

  if (typeof chirpId !== "string") {
    throw new BadRequestError("Invalid chirp ID");
  }

  const accessToken = getBearerToken(req);
  const subject = validateJWT(accessToken, config.api.secret);

  const chirp = await getChirp(chirpId);

  if (!chirp) {
    throw new NotFoundError("Couldn't find chirp");
  }

  if (subject !== chirp.userId) {
    throw new ForbiddenError("You can't delete this chirp");
  }

  const deleted = await deleteChirp(chirpId);

  if (!deleted) {
    throw new Error("Couldn't delete chirp");
  }

  res.status(204).send("chirp deleted successfully!");
}
