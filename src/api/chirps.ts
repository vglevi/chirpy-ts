import { Request, Response } from "express";
import { BadRequestError, NotFoundError } from "./errors.js";
import { createChirp, getChirp, getChirps } from "../db/queries/chirps.js";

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
  type parameters = { body: string; userId: string };

  const params: parameters = req.body;

  if (params.body.length > 140) {
    throw new BadRequestError("Chirp is too long. Max length is 140");
  }

  params.body = getCleanedBody(params.body);

  if (!params.body || !params.userId) {
    throw new BadRequestError("Missing required fields");
  }

  const chirp = await createChirp(params);

  if (!chirp) {
    throw new Error("Couldn't create chirp");
  }

  res.header("Content-Type", "application/json");
  res.status(201).send(JSON.stringify(chirp));
}

export async function handlerGetChirps(_: Request, res: Response) {
  const chirps = await getChirps();

  res.header("Content-Type", "application/json");
  res.status(200).send(JSON.stringify(chirps));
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
