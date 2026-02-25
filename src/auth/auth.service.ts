import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { findUser } from "../config/users";
import type { AuthUser } from "./auth.types";

export type LoginResult = { token: string; user: AuthUser };

export function login(username: string, password: string): LoginResult | null {
  const user = findUser(username);
  if (!user) {
    return null;
  }

  const isValid = bcrypt.compareSync(password, user.passwordHash);
  if (!isValid) {
    return null;
  }

  const payload: AuthUser = { username: user.username, role: user.role };
  const token = jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

  return { token, user: payload };
}
