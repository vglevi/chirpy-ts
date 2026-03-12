import { Request, Response } from "express";
import { config } from "../config.js";
import { resetUsers } from "../db/queries/users.js";

export async function handlerWriteHits(_: Request, res: Response) {
  res.set("Content-Type", "text/html; charset=utf-8");
  res.send(`<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.api.fileserverHits} times!</p>
  </body>
</html>`);
}

export async function handlerResetHits(_: Request, res: Response) {
  if (config.api.platform != "dev") {
    res.status(403).send();
  }

  config.api.fileserverHits = 0;
  res.write("Hits reset to 0\n");
  res.write(await resetUsers());
  res.end();
}
