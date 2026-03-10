import { Request, Response } from "express";

export async function handlerValidateJSON(req: Request, res: Response) {
  type parameters = {
    body: string;
  };

  const params: parameters = req.body;

  if (params.body.length > 140) {
    const respBody = { error: "Chirp is too long" };
    res.header("Content-Type", "application/json");
    res.status(400).send(JSON.stringify(respBody));
    return;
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
