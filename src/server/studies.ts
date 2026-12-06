import { validateStudyDraft } from "../domain/study.ts";
import type { StudyDraft, StudyDraftInput, StudyDraftSummary } from "../domain/study.ts";
import { getPool } from "./db.ts";

export async function createStudyDraft(ownerId: string, input: StudyDraftInput): Promise<string> {
  const draft = validateStudyDraft(input);
  const { rows } = await getPool().query<{ id: string }>(
    `INSERT INTO study (owner_id, title, objective, system_name, system_version, tasks, participation_notice)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
     RETURNING id`,
    [ownerId, draft.title, draft.objective, draft.systemName, draft.systemVersion, JSON.stringify(draft.tasks), draft.participationNotice],
  );
  return rows[0].id;
}

export async function listStudyDrafts(ownerId: string): Promise<StudyDraftSummary[]> {
  const { rows } = await getPool().query<StudyDraftSummary>(
    `SELECT id, title, system_name AS "systemName", system_version AS "systemVersion", created_at AS "createdAt"
     FROM study
     WHERE owner_id = $1 AND status = 'DRAFT'
     ORDER BY created_at DESC, id`,
    [ownerId],
  );
  return rows;
}

export async function getStudyDraft(ownerId: string, id: string): Promise<StudyDraft | null> {
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const { rows } = await getPool().query<StudyDraft>(
    `SELECT id, title, objective, system_name AS "systemName", system_version AS "systemVersion",
            tasks, participation_notice AS "participationNotice", created_at AS "createdAt"
     FROM study
     WHERE owner_id = $1 AND id = $2 AND status = 'DRAFT'`,
    [ownerId, id],
  );
  return rows[0] ?? null;
}
