import type { Request } from "express";
import type { UserRole } from "../config/users";

export type AuthUser = {
  username: string;
  role: UserRole;
};

export type AuthenticatedRequest = Request & { user: AuthUser };
