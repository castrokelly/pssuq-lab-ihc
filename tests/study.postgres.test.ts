import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { test } from "node:test";
import { StudyDraftValidationError } from "../src/domain/study.ts";
import { getPool } from "../src/server/db.ts";
import { createStudyDraft, deleteOwnedStudy, getStudyDraft, listStudyDrafts, updateStudyDraft } from "../src/server/studies.ts";

test("PostgreSQL persiste rascunho, exige catálogo fora de rascunho e separa proprietários", async (t) => {
  const pool = getPool();
  const owner = randomUUID();
  const other = randomUUID();
  const snapshotId = randomUUID();
  t.after(async () => {
    try {
      await pool.query("DELETE FROM study WHERE owner_id = $1", [owner]);
      await pool.query("DELETE FROM instrument_snapshot WHERE id = $1", [snapshotId]);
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
  assert.deepEqual(saved, { ...input, systemUrl: null, id, createdAt: saved.createdAt, revision: 1 });
  assert.deepEqual(await listStudyDrafts(owner), [{
    id, title: input.title, systemName: input.systemName, systemVersion: input.systemVersion, createdAt: saved.createdAt,
  }]);
  assert.equal(await getStudyDraft(other, id), null);
  assert.equal(await getStudyDraft(owner, "id-inválido"), null);
  assert.deepEqual(await listStudyDrafts(other), []);

  await t.test("exclusão confere proprietário e estado e remove sessões e respostas juntas", async () => {
    const disposable = await createStudyDraft(owner, input);
    const session = randomUUID();
    await pool.query("INSERT INTO evaluation_session(id,study_id,token_hash) VALUES($1,$2,$3)", [session, disposable, createHash("sha256").update(session).digest("hex")]);
    await pool.query("INSERT INTO item_response(session_id,item_number,response_state,value) VALUES($1,1,'ANSWERED',3)", [session]);
    assert.equal(await deleteOwnedStudy(other, disposable, input.title, "DRAFT"), false);
    assert.equal(await deleteOwnedStudy(owner, disposable, input.title, "CLOSED"), false);
    assert.equal(await deleteOwnedStudy(owner, disposable, input.title, "DRAFT"), true);
    assert.equal(await getStudyDraft(owner, disposable), null);
    assert.equal((await pool.query("SELECT id FROM evaluation_session WHERE id=$1", [session])).rowCount, 0);
    assert.equal((await pool.query("SELECT item_number FROM item_response WHERE session_id=$1", [session])).rowCount, 0);
  });

  for (const status of ["OPEN", "CLOSED", "ARCHIVED"]) {
    await assert.rejects(pool.query("UPDATE study SET status = $2 WHERE id = $1", [id, status]), {
      code: "23514",
      constraint: "study_snapshot_after_draft",
    });
  }

  await t.test("somente o proprietário altera os campos e a revisão do rascunho", async () => {
    const revised = {
      title: "Busca revisada",
      objective: "Avaliar a recuperação de resultados.",
      systemName: "Catálogo público",
      systemVersion: "2",
      systemUrl: "https://catalogo.example/busca",
      tasks: ["Abrir o catálogo.", "Buscar um artigo."],
      participationNotice: "Realize as tarefas na ordem indicada.",
    };
    assert.equal(await updateStudyDraft(other, id, 1, revised), "unavailable");
    assert.equal(await updateStudyDraft(owner, randomUUID(), 1, revised), "unavailable");
    assert.equal(await updateStudyDraft(owner, "id-inválido", 1, revised), "unavailable");
    await assert.rejects(updateStudyDraft(owner, id, 1, { ...revised, tasks: [] }), StudyDraftValidationError);
    assert.deepEqual(await getStudyDraft(owner, id), saved);
    assert.equal(await updateStudyDraft(owner, id, 1, { ...revised, title: " Busca revisada " }), "updated");
    assert.deepEqual(await getStudyDraft(owner, id), { ...saved, ...revised, revision: 2 });
    assert.equal((await listStudyDrafts(owner))[0].title, revised.title);
  });

  await t.test("URL pode ser criada, mantida por um cliente anterior e removida explicitamente", async () => {
    const systemUrl = "https://sistema.example/app#inicio";
    const target = await createStudyDraft(owner, { ...input, systemUrl });
    assert.equal((await getStudyDraft(owner, target))?.systemUrl, systemUrl);
    assert.equal(await updateStudyDraft(owner, target, 1, input), "updated");
    assert.equal((await getStudyDraft(owner, target))?.systemUrl, systemUrl);
    assert.equal(await updateStudyDraft(owner, target, 2, { ...input, systemUrl: "" }), "updated");
    assert.equal((await getStudyDraft(owner, target))?.systemUrl, null);
  });

  await t.test("duas edições da mesma revisão preservam integralmente a que foi aceita", async () => {
    const target = await createStudyDraft(owner, input);
    const proposals = [
      { ...input, title: "Proposta A", tasks: ["Tarefa A"] },
      { ...input, title: "Proposta B", tasks: ["Tarefa B"] },
    ];
    const results = await Promise.all(proposals.map((proposal) => updateStudyDraft(owner, target, 1, proposal)));
    const winner = results.indexOf("updated");
    assert.deepEqual([...results].sort(), ["conflict", "updated"]);
    const current = await getStudyDraft(owner, target);
    assert.ok(current);
    assert.deepEqual(current, { ...proposals[winner], systemUrl: null, id: target, createdAt: current.createdAt, revision: 2 });
    assert.equal(await updateStudyDraft(owner, target, 1, input), "conflict");
    assert.deepEqual(await getStudyDraft(owner, target), current);
    assert.equal(await updateStudyDraft(owner, target, current.revision, input), "updated");
  });

  await t.test("rascunho aberto, encerrado ou arquivado recusa edições mesmo com a revisão original", async () => {
    const target = await createStudyDraft(owner, input);
    const content = JSON.stringify({ integrationFixture: snapshotId });
    await pool.query(
      `INSERT INTO instrument_snapshot (id, instrument_version, language, content, content_sha256, source_citation)
       VALUES ($1, 'PSSUQ-3', 'en', $2, $3, 'Amostra sintética para teste de transição de estado')`,
      [snapshotId, content, createHash("sha256").update(content).digest("hex")],
    );
    for (const status of ["OPEN", "CLOSED", "ARCHIVED"]) {
      await pool.query("UPDATE study SET status = $2, snapshot_id = $3 WHERE id = $1", [target, status, snapshotId]);
      assert.equal(await updateStudyDraft(owner, target, 1, { ...input, title: "Edição tardia" }), "unavailable");
      const { rows } = await pool.query("SELECT title, revision, status FROM study WHERE id = $1", [target]);
      assert.deepEqual(rows[0], { title: input.title, revision: 1, status });
    }
  });
});
