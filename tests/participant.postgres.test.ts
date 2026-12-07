import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { SCORING_VERSION } from "../src/domain/pssuq.ts";
import { getPool } from "../src/server/db.ts";
import {
  finishParticipantTasks, getParticipantSession, issueParticipantInvite, submitParticipantResponses,
} from "../src/server/participants.ts";
import { tokenHash } from "../src/server/researcher-keys.ts";
import { createStudyDraft, openStudy } from "../src/server/studies.ts";

test("sessões de participantes no PostgreSQL", async (t) => {
  const pool = getPool();
  const owner = randomUUID();
  const other = randomUUID();
  const catalogId = randomUUID();
  const legacyId = randomUUID();
  const draft = {
    title: "Teste de participação", objective: "Objetivo sintético.", systemName: "Sistema de teste", systemVersion: "1",
    tasks: ["Executar uma tarefa sintética."], participationNotice: "Estudo com dados de teste.",
  };
  const instrument = {
    instructions: `Synthetic instructions ${catalogId}`,
    scale: { min: 1, max: 7, minLabel: "Strongly agree", maxLabel: "Strongly disagree", notApplicable: "Not applicable" },
    items: Array.from({ length: 16 }, (_, index) => {
      const item = { number: index + 1, text: `Synthetic item ${index + 1}` };
      return index === 7 ? { ...item, note: "Synthetic note" } : item;
    }),
  };

  t.after(async () => {
    try {
      await pool.query(
        `DELETE FROM item_response r USING evaluation_session e, study s
         WHERE r.session_id = e.id AND e.study_id = s.id AND s.owner_id = $1`, [owner],
      );
      await pool.query("DELETE FROM evaluation_session e USING study s WHERE e.study_id = s.id AND s.owner_id = $1", [owner]);
      await pool.query("DELETE FROM study WHERE owner_id = $1", [owner]);
      await pool.query("DELETE FROM instrument_snapshot WHERE id IN ($1, $2)", [catalogId, legacyId]);
      await pool.query("DELETE FROM researcher WHERE id IN ($1, $2)", [owner, other]);
    } finally {
      await pool.end();
    }
  });
  await pool.query(
    `INSERT INTO researcher (id, auth_subject, display_name) VALUES
     ($1, $1::uuid::text, 'Teste de participação'), ($2, $2::uuid::text, 'Outro teste')`, [owner, other],
  );
  await pool.query(
    `INSERT INTO instrument_snapshot (id, instrument_version, language, content, content_sha256, source_citation, protocol_reviewed_at)
     VALUES ($1, 'PSSUQ-3', 'en', $2::jsonb, encode(sha256(convert_to($2::jsonb::text, 'UTF8')), 'hex'),
             'Synthetic catalog', now()),
            ($3, 'PSSUQ-3', 'en', '{}'::jsonb, encode(sha256(convert_to($3::uuid::text, 'UTF8')), 'hex'),
             'Synthetic legacy catalog', NULL)`,
    [catalogId, JSON.stringify({ ...instrument, extraField: "Internal metadata" }), legacyId],
  );
  async function invite(studyId: string) {
    const token = await issueParticipantInvite(owner, studyId);
    assert.ok(token);
    const { rows: [session] } = await pool.query(
      "SELECT id, token_hash FROM evaluation_session WHERE token_hash = $1 AND study_id = $2", [tokenHash(token), studyId],
    );
    assert.equal(session.token_hash, tokenHash(token));
    assert.notEqual(session.token_hash, token);
    return { token, id: session.id as string };
  }
  async function stored(id: string) {
    return (await pool.query(
      "SELECT item_number, response_state, value, comment FROM item_response WHERE session_id = $1 ORDER BY item_number", [id],
    )).rows;
  }
  const id = await createStudyDraft(owner, draft);
  const answers = [1, "NA", null, 7, ...Array(12).fill(null)];
  const comments = [" Teste ", null, "   ", "Detalhe", ...Array(12).fill(null)];

  await t.test("somente o proprietário emite convites, com catálogo revisado e estudo aberto", async () => {
    assert.equal(await issueParticipantInvite(owner, id), null);
    const legacy = await createStudyDraft(owner, draft);
    await pool.query("UPDATE study SET status = 'OPEN', snapshot_id = $2 WHERE id = $1", [legacy, legacyId]);
    assert.equal(await issueParticipantInvite(owner, legacy), null);
    assert.equal(await openStudy(owner, id, 1, catalogId), "opened");
    assert.equal(await issueParticipantInvite(other, id), null);
    assert.equal(await issueParticipantInvite(owner, randomUUID()), null);
    for (const unknown of ["invalid", "z".repeat(43)]) {
      assert.equal(await getParticipantSession(unknown), null);
      assert.equal(await finishParticipantTasks(unknown), "UNAVAILABLE");
      assert.equal(await submitParticipantResponses(unknown, answers), "UNAVAILABLE");
    }
  });

  await t.test("o roteiro precede o catálogo e as 16 posições aceitam inteiro, NA e branco distintos", async () => {
    const session = await invite(id);
    assert.deepEqual(await getParticipantSession(session.token), { status: "CREATED", ...draft });
    assert.equal(await submitParticipantResponses(session.token, answers), "TASKS_REQUIRED");
    assert.deepEqual(await stored(session.id), []);
    assert.equal(await finishParticipantTasks(session.token), "TASKS_FINISHED");
    assert.equal(await finishParticipantTasks(session.token), "TASKS_FINISHED");
    assert.deepEqual(await getParticipantSession(session.token), {
      status: "TASKS_FINISHED", title: draft.title, sourceCitation: "Synthetic catalog", instrument,
    });
    for (const invalid of [[], Array(16), Array(16).fill(0), Array(16).fill(8), Array(16).fill("1"), Array(16).fill(1.5)]) {
      assert.equal(await submitParticipantResponses(session.token, invalid), "INVALID");
    }
    for (const invalid of [[], Array(16), Array(16).fill(1), Array(16).fill("\0"), Array(16).fill("a".repeat(2001))]) {
      assert.equal(await submitParticipantResponses(session.token, answers, invalid), "INVALID");
    }
    assert.deepEqual(await stored(session.id), []);
    assert.equal(await submitParticipantResponses(session.token, answers, comments), "SUBMITTED");
    const rows = await stored(session.id);
    assert.equal(rows.length, 16);
    assert.deepEqual(rows.slice(0, 4), [
      { item_number: 1, response_state: "ANSWERED", value: 1, comment: "Teste" },
      { item_number: 2, response_state: "NA", value: null, comment: null },
      { item_number: 3, response_state: "MISSING", value: null, comment: null },
      { item_number: 4, response_state: "ANSWERED", value: 7, comment: "Detalhe" },
    ]);
    assert.deepEqual(await getParticipantSession(session.token), { status: "SUBMITTED" });
    assert.equal(await finishParticipantTasks(session.token), "SUBMITTED");
    assert.equal(await submitParticipantResponses(session.token, []), "SUBMITTED");
    const { rows: [saved] } = await pool.query(
      "SELECT scoring_version, submitted_at >= tasks_finished_at AS in_order FROM evaluation_session WHERE id = $1", [session.id],
    );
    assert.equal(saved.scoring_version, SCORING_VERSION);
    assert.equal(saved.in_order, true);
    assert.deepEqual(await stored(session.id), rows);
  });

  await t.test("envios concorrentes preservam apenas o primeiro conjunto completo", async () => {
    const session = await invite(id);
    await finishParticipantTasks(session.token);
    const results = await Promise.all([1, 7].map((value) => submitParticipantResponses(session.token, Array(16).fill(value))));
    assert.deepEqual(results, ["SUBMITTED", "SUBMITTED"]);
    const rows = await stored(session.id);
    assert.equal(rows.length, 16);
    assert.ok([1, 7].includes(rows[0].value));
    assert.ok(rows.every((row) => row.value === rows[0].value && row.comment === null));
  });

  await t.test("erro de persistência conserva a sessão apta a repetir o envio", async () => {
    const session = await invite(id);
    await finishParticipantTasks(session.token);
    await pool.query("INSERT INTO item_response (session_id, item_number, response_state) VALUES ($1, 16, 'NA')", [session.id]);
    await assert.rejects(submitParticipantResponses(session.token, answers), { code: "23505" });
    assert.equal((await getParticipantSession(session.token))?.status, "TASKS_FINISHED");
    assert.deepEqual(await stored(session.id), [{ item_number: 16, response_state: "NA", value: null, comment: null }]);
    await pool.query("DELETE FROM item_response WHERE session_id = $1 AND item_number = 16", [session.id]);
    assert.equal(await submitParticipantResponses(session.token, Array(16).fill(null)), "SUBMITTED");
    assert.equal((await stored(session.id)).length, 16);
  });

  await t.test("fechamento concorrente impede o envio pendente e preserva as confirmações anteriores", async () => {
    const completed = await invite(id);
    await finishParticipantTasks(completed.token);
    await submitParticipantResponses(completed.token, answers);
    const pending = await invite(id);
    await finishParticipantTasks(pending.token);
    const closer = await pool.connect();
    let receipt: Promise<string> | undefined;
    try {
      await closer.query("BEGIN");
      const { rows: [row] } = await closer.query("SELECT pg_backend_pid() AS pid");
      await closer.query("UPDATE study SET status = 'CLOSED', closed_at = now() WHERE id = $1", [id]);
      receipt = submitParticipantResponses(pending.token, answers);
      const deadline = Date.now() + 5000;
      let blocked = false;
      while (!blocked && Date.now() < deadline) {
        const lock = await pool.query("SELECT 1 FROM pg_stat_activity WHERE $1::int = ANY(pg_blocking_pids(pid))", [row.pid]);
        blocked = lock.rowCount !== 0;
        if (!blocked) await delay(25);
      }
      assert.ok(blocked, "o envio deve aguardar o fechamento que já bloqueou o estudo");
      await closer.query("COMMIT");
    } catch (error) {
      await closer.query("ROLLBACK");
      throw error;
    } finally {
      closer.release();
      await receipt;
    }
    assert.equal(await receipt, "CLOSED");
    assert.deepEqual(await stored(pending.id), []);
    assert.deepEqual(await getParticipantSession(pending.token), { status: "CLOSED" });
    assert.equal(await finishParticipantTasks(pending.token), "CLOSED");
    assert.equal(await issueParticipantInvite(owner, id), null);
    assert.equal(await submitParticipantResponses(completed.token, answers), "SUBMITTED");
    assert.deepEqual(await getParticipantSession(completed.token), { status: "SUBMITTED" });
  });
});
