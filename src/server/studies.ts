import type { PoolClient } from "pg";
import { isCollectionCatalog, isReviewedCatalog, type InstrumentCatalogRow } from "../domain/instrument-catalog.ts";
import { pilotCatalogId, pilotContent, pilotSource } from "../domain/pilot-pt-br.ts";
import { INSTRUMENT_VERSION } from "../domain/pssuq.ts";
import { StudyDraftValidationError, validateStudyDraft } from "../domain/study.ts";
import type { ReviewedCatalog, Study, StudyDraft, StudyDraftInput, StudyDraftSummary, StudySummary } from "../domain/study.ts";
import { getPool } from "./db.ts";

const studyIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function deleteOwnedStudy(owner: string, id: string, title: string, status: string) {
  if (!studyIdPattern.test(id)) return false;
  const db = await getPool().connect();
  try {
    await db.query("BEGIN");
    const target = await db.query("SELECT id FROM study WHERE owner_id=$1 AND id=$2 AND title=$3 AND status=$4 FOR UPDATE", [owner, id, title, status]);
    if (!target.rowCount) {
      await db.query("ROLLBACK");
      return false;
    }
    await db.query("DELETE FROM item_response r USING evaluation_session e WHERE r.session_id=e.id AND e.study_id=$1", [id]);
    await db.query("DELETE FROM evaluation_session WHERE study_id=$1", [id]);
    await db.query("DELETE FROM study WHERE owner_id=$1 AND id=$2", [owner, id]);
    await db.query("COMMIT");
    return true;
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    db.release();
  }
}
const summaryColumns = `s.id, s.title, s.system_name AS "systemName", s.system_version AS "systemVersion", s.created_at AS "createdAt"`;
const detailColumns = `${summaryColumns}, s.system_url AS "systemUrl", s.objective, s.tasks, s.participation_notice AS "participationNotice", s.revision`;
const catalogColumns = `id, instrument_version AS "instrumentVersion", language, item_count AS "itemCount",
  source_citation AS "sourceCitation", protocol_reviewed_at AS "reviewedAt", content::text AS "contentText",
  content_sha256 AS "contentSha256"`;

function draftValues(input: StudyDraftInput) {
  const draft = validateStudyDraft(input);
  return [draft.title, draft.objective, draft.systemName, draft.systemVersion, JSON.stringify(draft.tasks), draft.participationNotice, draft.systemUrl];
}

export async function createStudyDraft(ownerId: string, input: StudyDraftInput): Promise<string> {
  const values = draftValues(input);
  const { rows } = await getPool().query<{ id: string }>(
    `INSERT INTO study (owner_id, title, objective, system_name, system_version, tasks, participation_notice, system_url)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)
     RETURNING id`,
    [ownerId, ...values],
  );
  return rows[0].id;
}

export async function listStudyDrafts(ownerId: string): Promise<StudyDraftSummary[]> {
  const { rows } = await getPool().query<StudyDraftSummary>(
    `SELECT ${summaryColumns} FROM study s WHERE s.owner_id = $1 AND s.status = 'DRAFT'
     ORDER BY s.created_at DESC, s.id`,
    [ownerId],
  );
  return rows;
}

export async function getStudyDraft(ownerId: string, id: string): Promise<StudyDraft | null> {
  if (!studyIdPattern.test(id)) return null;
  const { rows } = await getPool().query<StudyDraft>(
    `SELECT ${detailColumns} FROM study s WHERE s.owner_id = $1 AND s.id = $2 AND s.status = 'DRAFT'`,
    [ownerId, id],
  );
  return rows[0] ?? null;
}

export async function listStudies(ownerId: string): Promise<StudySummary[]> {
  const { rows } = await getPool().query<StudySummary>(
    `SELECT ${summaryColumns}, s.status FROM study s WHERE s.owner_id = $1 ORDER BY s.created_at DESC, s.id`,
    [ownerId],
  );
  return rows;
}

export async function getStudy(ownerId: string, id: string): Promise<Study | null> {
  if (!studyIdPattern.test(id)) return null;
  const { rows } = await getPool().query<Study>(
    `SELECT ${detailColumns}, s.status, s.opened_at AS "openedAt", s.snapshot_id AS "snapshotId",
            CASE WHEN i.id IS NOT NULL THEN jsonb_build_object(
              'id', i.id, 'instrumentVersion', i.instrument_version, 'language', i.language, 'sourceCitation', i.source_citation
            ) END AS snapshot
     FROM study s LEFT JOIN instrument_snapshot i ON i.id = s.snapshot_id
     WHERE s.owner_id = $1 AND s.id = $2`,
    [ownerId, id],
  );
  return rows[0] ?? null;
}

export async function listReviewedCatalogs(): Promise<ReviewedCatalog[]> {
  const { rows } = await getPool().query<InstrumentCatalogRow & { id: string; reviewedAt: Date }>(
    `SELECT ${catalogColumns} FROM instrument_snapshot
     WHERE protocol_reviewed_at IS NOT NULL AND instrument_version = 'PSSUQ-3' AND language = 'en'
     ORDER BY protocol_reviewed_at DESC, id`,
  );
  return rows.filter(isReviewedCatalog).map(({ id, instrumentVersion, language, sourceCitation, reviewedAt }) =>
    ({ id, instrumentVersion, language, sourceCitation, reviewedAt }));
}

export async function updateStudyDraft(
  ownerId: string,
  id: string,
  expectedRevision: number,
  input: StudyDraftInput,
): Promise<"updated" | "conflict" | "unavailable"> {
  if (!studyIdPattern.test(id) || !Number.isSafeInteger(expectedRevision) || expectedRevision < 1) return "unavailable";
  const values = draftValues(input);
  const pool = getPool();
  const result = await pool.query(
    `UPDATE study
     SET title = $4, objective = $5, system_name = $6, system_version = $7,
         tasks = $8::jsonb, participation_notice = $9, system_url = CASE WHEN $11 THEN $10 ELSE system_url END,
         revision = revision + 1
     WHERE owner_id = $1 AND id = $2 AND status = 'DRAFT' AND revision = $3::bigint`,
    [ownerId, id, expectedRevision, ...values, input.systemUrl !== undefined],
  );
  if (result.rowCount === 1) return "updated";
  const current = await pool.query(
    "SELECT 1 FROM study WHERE owner_id = $1 AND id = $2 AND status = 'DRAFT'",
    [ownerId, id],
  );
  return current.rowCount === 1 ? "conflict" : "unavailable";
}

type OpenResult = "opened" | "conflict" | "unavailable" | "catalog_unavailable" | "invalid_draft";

async function selectOpeningCatalog(client: PoolClient, selection: string) {
  type StoredCatalog = InstrumentCatalogRow & { id: string };
  if (!studyIdPattern.test(selection)) return;
  if (selection === pilotCatalogId) {
    await client.query(
      `INSERT INTO instrument_snapshot (id, instrument_version, language, item_count, content, content_sha256, source_citation)
       VALUES ($1, $2, 'pt-BR', 16, $3::jsonb, encode(sha256(convert_to($3::jsonb::text, 'UTF8')), 'hex'), $4)
       ON CONFLICT DO NOTHING`,
      [pilotCatalogId, INSTRUMENT_VERSION, JSON.stringify(pilotContent), pilotSource],
    );
  }
  const { rows } = await client.query<StoredCatalog>(
    `SELECT ${catalogColumns} FROM instrument_snapshot WHERE id = $1 AND language = $2 FOR SHARE`,
    [selection, selection === pilotCatalogId ? "pt-BR" : "en"],
  );
  return rows[0];
}

async function openLockedDraft(
  client: PoolClient, ownerId: string, id: string, expectedRevision: number, snapshotId: string,
): Promise<OpenResult> {
  const { rows: [draft] } = await client.query<StudyDraft>(
    `SELECT ${detailColumns} FROM study s WHERE s.owner_id = $1 AND s.id = $2 AND s.status = 'DRAFT' FOR UPDATE`,
    [ownerId, id],
  );
  if (!draft) return "unavailable";
  if (draft.revision !== expectedRevision) return "conflict";
  try {
    validateStudyDraft(draft);
  } catch (error) {
    if (error instanceof StudyDraftValidationError) return "invalid_draft";
    throw error;
  }

  const catalog = await selectOpeningCatalog(client, snapshotId);
  if (!catalog || !isCollectionCatalog(catalog)) return "catalog_unavailable";
  await client.query(
    `UPDATE study SET status = 'OPEN', opened_at = now(), snapshot_id = $2, revision = revision + 1 WHERE id = $1`,
    [id, catalog.id],
  );
  return "opened";
}

export async function openStudy(
  ownerId: string, id: string, expectedRevision: number, snapshotId: string,
): Promise<OpenResult> {
  if (!studyIdPattern.test(id) || !Number.isSafeInteger(expectedRevision) || expectedRevision < 1) return "unavailable";
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await openLockedDraft(client, ownerId, id, expectedRevision, snapshotId);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
