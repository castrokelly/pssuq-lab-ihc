import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { getPool } from "../src/server/db.ts";
import {
  createStudyDraft, getStudy, getStudyDraft, listReviewedCatalogs, listStudies, openStudy, updateStudyDraft,
} from "../src/server/studies.ts";

test("abertura de estudo com snapshot e revisão do rascunho no PostgreSQL", async (t) => {
  const pool = getPool();
  const owner = randomUUID();
  const other = randomUUID();
  const catalogIds: string[] = [];
  const input = {
    title: "Abertura sintética", objective: "Comparar fluxos.", systemName: "Teste", systemVersion: "1",
    tasks: ["Executar a tarefa de exemplo."], participationNotice: "Dados sintéticos para este teste.",
  };
  t.after(async () => {
    try {
      await pool.query("DELETE FROM study WHERE owner_id = $1", [owner]);
      await pool.query("DELETE FROM instrument_snapshot WHERE id = ANY($1::uuid[])", [catalogIds]);
      await pool.query("DELETE FROM researcher WHERE id IN ($1, $2)", [owner, other]);
    } finally {
      await pool.end();
    }
  });
  await pool.query(
    `INSERT INTO researcher (id, auth_subject, display_name) VALUES
     ($1, $1::uuid::text, 'Teste de abertura'), ($2, $2::uuid::text, 'Outro teste')`, [owner, other],
  );

  async function insertCatalog({ reviewed = true, intactHash = true, itemCount = 16 } = {}) {
    const id = randomUUID();
    const content = {
      instructions: `Synthetic instructions ${id}`,
      scale: { min: 1, max: 7, minLabel: "Strongly agree", maxLabel: "Strongly disagree", notApplicable: "Not applicable" },
      items: Array.from({ length: itemCount }, (_, index) => ({ number: index + 1, text: `Synthetic item ${index + 1}` })),
    };
    await pool.query(
      `INSERT INTO instrument_snapshot (id, instrument_version, language, content, content_sha256, source_citation, protocol_reviewed_at)
       VALUES ($1, 'PSSUQ-3', 'en', $2::jsonb,
         CASE WHEN $3 THEN encode(sha256(convert_to($2::jsonb::text, 'UTF8')), 'hex') ELSE repeat('0', 64) END,
         'Synthetic test catalog', CASE WHEN $4 THEN now() END)`,
      [id, JSON.stringify(content), intactHash, reviewed],
    );
    catalogIds.push(id);
    return id;
  }

  const valid = await insertCatalog();
  const another = await insertCatalog();
  const unreviewed = await insertCatalog({ reviewed: false });

  await t.test("ausência, hash divergente e catálogo incompleto mantêm o rascunho intacto", async () => {
    const id = await createStudyDraft(owner, input);
    const initial = await getStudy(owner, id);
    assert.equal(initial?.snapshot, null);
    const brokenHash = await insertCatalog({ intactHash: false });
    const incomplete = await insertCatalog({ itemCount: 15 });
    const choices = (await listReviewedCatalogs()).filter((entry) => catalogIds.includes(entry.id));
    assert.deepEqual(choices.map((entry) => entry.id).sort(), [valid, another].sort());
    for (const choice of choices) {
      assert.deepEqual(Object.keys(choice).sort(), ["id", "language", "instrumentVersion", "sourceCitation", "reviewedAt"].sort());
      assert.ok(choice.reviewedAt instanceof Date);
    }
    for (const candidate of [randomUUID(), "", unreviewed, brokenHash, incomplete]) {
      assert.equal(await openStudy(owner, id, 1, candidate), "catalog_unavailable");
    }
    assert.equal(await openStudy(other, id, 1, valid), "unavailable");
    assert.equal(await openStudy(owner, randomUUID(), 1, valid), "unavailable");
    assert.equal(await getStudy(other, id), null);
    assert.deepEqual(await listStudies(other), []);
    assert.deepEqual(await getStudy(owner, id), initial);
    assert.equal(await updateStudyDraft(owner, id, 1, input), "updated");
    assert.equal(await openStudy(owner, id, 1, valid), "conflict");
    await pool.query("UPDATE study SET objective = '' WHERE id = $1", [id]);
    assert.equal(await openStudy(owner, id, 2, valid), "invalid_draft");
    assert.equal((await getStudy(owner, id))?.status, "DRAFT");
  });

  await t.test("duas aberturas concorrentes congelam uma única versão consultável pelo proprietário", async () => {
    const id = await createStudyDraft(owner, input);
    const candidates = [valid, another];
    const results = await Promise.all(candidates.map((candidate) => openStudy(owner, id, 1, candidate)));
    assert.deepEqual([...results].sort(), ["opened", "unavailable"]);
    const chosen = candidates[results.indexOf("opened")];
    const study = await getStudy(owner, id);
    assert.ok(study?.openedAt instanceof Date);
    assert.equal(study.status, "OPEN");
    assert.equal(study.revision, 2);
    assert.equal(study.snapshotId, chosen);
    assert.deepEqual(study.snapshot, { id: chosen, instrumentVersion: "PSSUQ-3", language: "en", sourceCitation: "Synthetic test catalog" });
    assert.equal(await getStudyDraft(owner, id), null);
    assert.equal(await getStudy(other, id), null);
    assert.equal(await updateStudyDraft(owner, id, 2, input), "unavailable");
    await assert.rejects(pool.query("UPDATE instrument_snapshot SET content_sha256 = repeat('1',64) WHERE id = $1", [chosen]),
      { code: "23514", constraint: "instrument_snapshot_immutable" });
    await assert.rejects(pool.query("DELETE FROM instrument_snapshot WHERE id = $1", [chosen]), { code: "23503" });
    for (const status of ["OPEN", "CLOSED", "ARCHIVED"]) {
      await pool.query("UPDATE study SET status = $2, closed_at = CASE WHEN $2 = 'CLOSED' THEN now() ELSE closed_at END WHERE id = $1", [id, status]);
      assert.equal((await listStudies(owner)).find((item) => item.id === id)?.status, status);
      assert.equal((await getStudy(owner, id))?.status, status);
      await assert.rejects(pool.query("UPDATE study SET snapshot_id = $2 WHERE id = $1", [id, unreviewed]),
        { code: "23514", constraint: "study_snapshot_immutable" });
      await assert.rejects(pool.query("UPDATE study SET status = 'DRAFT' WHERE id = $1", [id]),
        { code: "23514", constraint: "study_snapshot_immutable" });
      assert.equal(await openStudy(owner, id, 2, another), "unavailable");
    }
    const protocolChanges: [string, string | null][] = [
      ["owner_id", other], ["title", "Outro"], ["objective", "Outro"], ["system_name", "Outro"],
      ["system_version", "Outra"], ["tasks", JSON.stringify(["Outra"])], ["participation_notice", "Outra"],
      ["system_url", "https://destino-alterado.example/"],
      ["opened_at", null],
    ];
    for (const [column, value] of protocolChanges) {
      await assert.rejects(pool.query(`UPDATE study SET ${column} = $2 WHERE id = $1`, [id, value]),
        { code: "23514", constraint: "study_protocol_immutable" });
    }
  });

  await t.test("edição simultânea à abertura não sobrescreve a decisão vencedora", async () => {
    const id = await createStudyDraft(owner, input);
    const [edit, opening] = await Promise.all([
      updateStudyDraft(owner, id, 1, { ...input, title: "Revisado" }),
      openStudy(owner, id, 1, valid),
    ]);
    const study = await getStudy(owner, id);
    assert.equal(study?.revision, 2);
    if (edit === "updated") {
      assert.equal(opening, "conflict");
      assert.equal(study.status, "DRAFT");
      assert.equal(study.title, "Revisado");
      assert.equal(study.snapshot, null);
    } else {
      assert.equal(edit, "unavailable");
      assert.equal(opening, "opened");
      assert.equal(study.status, "OPEN");
      assert.equal(study.title, input.title);
    }
  });

  await t.test("estudo legado conserva a fonte vinculada mesmo sem registro de revisão", async () => {
    const id = await createStudyDraft(owner, input);
    await pool.query("UPDATE study SET status = 'CLOSED', snapshot_id = $2 WHERE id = $1", [id, unreviewed]);
    const study = await getStudy(owner, id);
    assert.equal(study?.snapshot?.id, unreviewed);
    assert.equal(study.openedAt, null);
    await assert.rejects(pool.query("UPDATE instrument_snapshot SET source_citation = 'Outra fonte' WHERE id = $1", [unreviewed]),
      { code: "23514", constraint: "instrument_snapshot_immutable" });
  });
});
