import { Request, Response } from "express";
import { BadRequestError } from "./errors.js";

export async function handlerValidateJSON(req: Request, res: Response) {
  type parameters = {
    body: string;
  };

  const params: parameters = req.body;

  if (params.body.length > 140) {
    throw new BadRequestError("Chirp is too long. Max length is 140");
  }

  const respBody = { cleanedBody: getCleanedBody(params.body) };
  res.header("Content-Type", "application/json");
  res.status(200).send(JSON.stringify(respBody));
}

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
