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

  const respBody = { valid: true };
  res.header("Content-Type", "application/json");
  res.status(200).send(JSON.stringify(respBody));
}
