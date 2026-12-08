export const MAX_INVITES_PER_BATCH = 100;

export function isValidInviteCount(count: number): boolean {
  return Number.isInteger(count) && count >= 1 && count <= MAX_INVITES_PER_BATCH;
}
