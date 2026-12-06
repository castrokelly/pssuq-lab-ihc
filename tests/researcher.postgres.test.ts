import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { getPool } from "../src/server/db.ts";
import { newResearcherToken, researcherSubject, tokenHash } from "../src/server/researcher-keys.ts";
import { findSessionResearcher, issueResearcherSession, revokeResearcherSession } from "../src/server/researcher-sessions.ts";

test("PostgreSQL autentica a chave do pesquisador e rejeita sessões expiradas ou revogadas", async (t) => {
  const pool = getPool();
  const id = randomUUID();
  const accessKey = newResearcherToken();
  const displayName = "Pesquisador de teste";
  t.after(async () => {
    try {
      await pool.query("DELETE FROM researcher WHERE id = $1", [id]);
    } finally {
      await pool.end();
    }
  });
  await pool.query("INSERT INTO researcher (id, auth_subject, display_name) VALUES ($1, $2, $3)",
    [id, researcherSubject(accessKey), displayName]);

  assert.equal(await issueResearcherSession("chave inválida"), null);
  assert.equal(await issueResearcherSession(newResearcherToken()), null);
  assert.equal(await findSessionResearcher(accessKey), null);

  const session = await issueResearcherSession(accessKey);
  assert.ok(session);
  assert.notEqual(session, accessKey);
  assert.deepEqual(await findSessionResearcher(session), { id, displayName });
  const stored = await pool.query("SELECT token_hash FROM researcher_session WHERE researcher_id = $1", [id]);
  assert.deepEqual(stored.rows, [{ token_hash: tokenHash(session) }]);

  await pool.query("UPDATE researcher_session SET expires_at = now() WHERE token_hash = $1", [tokenHash(session)]);
  assert.equal(await findSessionResearcher(session), null);

  const nextSession = await issueResearcherSession(accessKey);
  assert.ok(nextSession);
  assert.notEqual(nextSession, session);
  assert.deepEqual(await findSessionResearcher(nextSession), { id, displayName });
  await revokeResearcherSession(nextSession);
  assert.equal(await findSessionResearcher(nextSession), null);
  await revokeResearcherSession(nextSession);
});
