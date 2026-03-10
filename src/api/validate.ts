import { Request, Response } from "express";

export async function handlerValidateJSON(req: Request, res: Response) {
  let body = "";

  req.on("data", (chunk) => {
    body += chunk;
  });

  req.on("end", () => {
    try {
      const parsedBody = JSON.parse(body);
      if (parsedBody.body.length > 140) {
        throw new Error();
      }

      const respBody = { valid: true };
      res.header("Content-Type", "application/json");
      res.status(200).send(JSON.stringify(respBody));
    } catch (error) {
      if (error instanceof Error) {
        const respBody = { error: "Chirp is too long" };
        res.header("Content-Type", "application/json");
        res.status(400).send(JSON.stringify(respBody));
      } else {
        const respBody = { error: "Something went wrong" };
        res.header("Content-Type", "application/json");
        res.status(400).send(JSON.stringify(respBody));
      }
    }
  });
}
