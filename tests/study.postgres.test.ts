import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { getPool } from "../src/server/db.ts";
import { createStudyDraft, getStudyDraft, listStudyDrafts } from "../src/server/studies.ts";

test("PostgreSQL persiste rascunho, exige catálogo fora de rascunho e separa proprietários", async (t) => {
  const pool = getPool();
  const owner = randomUUID();
  const other = randomUUID();
  t.after(async () => {
    try {
      await pool.query("DELETE FROM study WHERE owner_id = $1", [owner]);
      await pool.query("DELETE FROM researcher WHERE id IN ($1, $2)", [owner, other]);
    } finally {
      await pool.end();
    }
  });
  await pool.query(
    `INSERT INTO researcher (id, auth_subject, display_name)
     VALUES ($1, $1::uuid::text, 'Teste 1'), ($2, $2::uuid::text, 'Teste 2')`,
    [owner, other],
  );
  const input = {
    title: "Rascunho de integração",
    objective: "Avaliar o catálogo.",
    systemName: "Catálogo",
    systemVersion: "1.0",
    tasks: ["Buscar um livro.", "Abrir a ficha."],
    participationNotice: "Use o catálogo de demonstração.",
  };
  const id = await createStudyDraft(owner, input);
  const saved = await getStudyDraft(owner, id);
  assert.ok(saved?.createdAt instanceof Date);
  assert.deepEqual(saved, { ...input, id, createdAt: saved.createdAt });
  assert.deepEqual(await listStudyDrafts(owner), [{
    id, title: input.title, systemName: input.systemName, systemVersion: input.systemVersion, createdAt: saved.createdAt,
  }]);
  assert.equal(await getStudyDraft(other, id), null);
  assert.equal(await getStudyDraft(owner, "id-inválido"), null);
  assert.deepEqual(await listStudyDrafts(other), []);

  for (const status of ["OPEN", "CLOSED", "ARCHIVED"]) {
    await assert.rejects(pool.query("UPDATE study SET status = $2 WHERE id = $1", [id, status]), {
      code: "23514",
      constraint: "study_snapshot_after_draft",
    });
  }
});
