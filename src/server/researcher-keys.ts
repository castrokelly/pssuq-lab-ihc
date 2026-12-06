import { createHash, randomBytes } from "node:crypto";

export function newResearcherToken(): string {
  return randomBytes(32).toString("base64url");
}

export function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function researcherSubject(accessKey: string): string {
  return `key:${tokenHash(accessKey)}`;
}
