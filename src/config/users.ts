import bcrypt from "bcryptjs";

export type UserRole = "admin" | "normal" | "limited";

export type UserRecord = {
  username: string;
  passwordHash: string;
  role: UserRole;
};

const users: UserRecord[] = [
  { username: "admin", passwordHash: bcrypt.hashSync("admin123", 10), role: "admin" },
  { username: "normal", passwordHash: bcrypt.hashSync("normal123", 10), role: "normal" },
  { username: "limited", passwordHash: bcrypt.hashSync("limited123", 10), role: "limited" },
];

export function findUser(username: string): UserRecord | undefined {
  return users.find((user) => user.username === username);
}
