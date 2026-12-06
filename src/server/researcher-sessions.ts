import { getPool } from "./db.ts";
import { newResearcherToken, researcherSubject, tokenHash } from "./researcher-keys.ts";

const tokenFormat = /^[A-Za-z0-9_-]{43}$/;
export const sessionSeconds = 8 * 60 * 60;
type Researcher = { id: string; displayName: string };

export async function issueResearcherSession(accessKey: string): Promise<string | null> {
  if (!tokenFormat.test(accessKey)) return null;
  const token = newResearcherToken();
  const { rowCount } = await getPool().query(
    `WITH authorized AS (
       SELECT id FROM researcher WHERE auth_subject = $3
     ), expired AS (
       DELETE FROM researcher_session s USING authorized r
       WHERE s.researcher_id = r.id AND s.expires_at <= now()
     )
     INSERT INTO researcher_session (token_hash, researcher_id, expires_at)
     SELECT $1, id, now() + $2 * interval '1 second' FROM authorized`,
    [tokenHash(token), sessionSeconds, researcherSubject(accessKey)],
  );
  return rowCount === 1 ? token : null;
}

export async function findSessionResearcher(token?: string): Promise<Researcher | null> {
  if (!token || !tokenFormat.test(token)) return null;
  const { rows } = await getPool().query<Researcher>(
    `SELECT r.id, r.display_name AS "displayName"
     FROM researcher_session s JOIN researcher r ON r.id = s.researcher_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [tokenHash(token)],
  );
  return rows[0] ?? null;
}

export async function revokeResearcherSession(token?: string): Promise<void> {
  if (!token || !tokenFormat.test(token)) return;
  await getPool().query("DELETE FROM researcher_session WHERE token_hash = $1", [tokenHash(token)]);
}
