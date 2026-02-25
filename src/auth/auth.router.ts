import { Router } from "express";
import { login } from "./auth.service";

export function createAuthRouter(): Router {
  const router = Router();

  router.post("/auth/login", (req, res) => {
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!username || !password) {
      res.status(400).json({ message: "Invalid payload" });
      return;
    }

    const result = login(username, password);
    if (!result) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    res.json(result);
  });

  return router;
}
