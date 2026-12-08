import { randomBytes } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { isValidInviteCount } from "../domain/participant-invites.ts";
import { isCollectionCatalog, type InstrumentCatalogRow } from "../domain/instrument-catalog.ts";
import { SCORING_VERSION, validateAnswers } from "../domain/pssuq.ts";
import type { StudyDraftInput, StudyStatus } from "../domain/study.ts";
import { getPool } from "./db.ts";
import { tokenHash } from "./researcher-keys.ts";

type Instrument = {
  instructions: string;
  scale: { min: number; max: number; minLabel: string; maxLabel: string; notApplicable: string };
  items: { number: number; text: string; note?: string }[];
};

type EvaluatedSystem = { systemName: string; systemVersion: string; systemUrl: string | null };

export type ParticipantSession =
  | ({ status: "CREATED"; language: string } & StudyDraftInput & EvaluatedSystem)
  | ({ status: "TASKS_FINISHED"; language: string; title: string; sourceCitation: string; instrument: Instrument } & EvaluatedSystem)
  | { status: "SUBMITTED" }
  | { status: "CLOSED" };

type SessionRow = InstrumentCatalogRow & StudyDraftInput & EvaluatedSystem & {
  sessionId: string;
  sessionStatus: "CREATED" | "TASKS_FINISHED" | "SUBMITTED";
  studyStatus: StudyStatus;
};

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const tokenFormat = /^[A-Za-z0-9_-]{43}$/;
const catalogColumns = `i.instrument_version AS "instrumentVersion", i.language, i.item_count AS "itemCount",
  i.source_citation AS "sourceCitation", i.protocol_reviewed_at AS "reviewedAt", i.content::text AS "contentText",
  i.content_sha256 AS "contentSha256"`;

async function transaction<T>(operation: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await operation(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function issueParticipantInvite(ownerId: string, studyId: string): Promise<string | null> {
  const tokens = await issueParticipantInvites(ownerId, studyId, 1);
  return tokens?.[0] ?? null;
}

export async function issueParticipantInvites(ownerId: string, studyId: string, count: number): Promise<string[] | null> {
  if (!uuid.test(ownerId) || !uuid.test(studyId) || !isValidInviteCount(count)) return null;
  return transaction(async (client) => {
    const { rows: [catalog] } = await client.query<InstrumentCatalogRow>(
      `SELECT ${catalogColumns} FROM study s JOIN instrument_snapshot i ON i.id = s.snapshot_id
       WHERE s.id = $1 AND s.owner_id = $2 AND s.status = 'OPEN' FOR SHARE OF s`,
      [studyId, ownerId],
    );
    if (!catalog || !isCollectionCatalog(catalog)) return null;
    const tokens = Array.from({ length: count }, () => randomBytes(32).toString("base64url"));
    await client.query(
      `INSERT INTO evaluation_session (study_id, token_hash)
       SELECT $1, hash FROM unnest($2::text[]) AS batch(hash)`,
      [studyId, tokens.map(tokenHash)],
    );
    return tokens;
  });
}

async function findSession(db: Pool | PoolClient, token: string, lock: boolean): Promise<SessionRow | undefined> {
  const { rows } = await db.query<SessionRow>(
    `SELECT e.id AS "sessionId", e.status AS "sessionStatus", s.status AS "studyStatus", s.title, s.objective,
            s.system_name AS "systemName", s.system_version AS "systemVersion", s.system_url AS "systemUrl", s.tasks,
            s.participation_notice AS "participationNotice", ${catalogColumns}
     FROM evaluation_session e JOIN study s ON s.id = e.study_id JOIN instrument_snapshot i ON i.id = s.snapshot_id
     WHERE e.token_hash = $1 ${lock ? "FOR SHARE OF s FOR UPDATE OF e" : ""}`,
    [tokenHash(token)],
  );
  return rows[0];
}

function participantStatus(row: SessionRow | undefined) {
  if (!row) return "UNAVAILABLE";
  if (row.sessionStatus === "SUBMITTED") return "SUBMITTED";
  if (row.studyStatus !== "OPEN") return "CLOSED";
  if (!isCollectionCatalog(row)) return "UNAVAILABLE";
  return row.sessionStatus;
}

export async function getParticipantSession(token: string): Promise<ParticipantSession | null> {
  if (!tokenFormat.test(token)) return null;
  const row = await findSession(getPool(), token, false);
  if (!row) return null;
  const status = participantStatus(row);
  if (status === "UNAVAILABLE") return null;
  if (status === "SUBMITTED" || status === "CLOSED") return { status };
  const { language, title, objective, systemName, systemVersion, systemUrl, tasks, participationNotice } = row;
  if (status === "CREATED") return { status, language, title, objective, systemName, systemVersion, systemUrl, tasks, participationNotice };

  // participantStatus verified the shape and hash of exactly these bytes. Expose only questionnaire fields.
  const { instructions, scale, items } = JSON.parse(row.contentText) as Instrument;
  const { min, max, minLabel, maxLabel, notApplicable } = scale;
  return {
    status, language, title, systemName, systemVersion, systemUrl, sourceCitation: row.sourceCitation,
    instrument: {
      instructions,
      scale: { min, max, minLabel, maxLabel, notApplicable },
      items: items.map(({ number, text, note }) => note === undefined ? { number, text } : { number, text, note }),
    },
  };
}

type FinishTasksResult = "TASKS_FINISHED" | "TASKS_INCOMPLETE" | "SUBMITTED" | "CLOSED" | "UNAVAILABLE";

export async function finishParticipantTasks(token: string, checkedTasks: unknown): Promise<FinishTasksResult> {
  if (!tokenFormat.test(token)) return "UNAVAILABLE";
  return transaction(async (client) => {
    const row = await findSession(client, token, true);
    if (!row) return "UNAVAILABLE";
    const status = participantStatus(row);
    if (status !== "CREATED") return status;
    if (!Array.isArray(checkedTasks) || checkedTasks.length !== row.tasks.length) return "TASKS_INCOMPLETE";
    const checked = new Set(checkedTasks);
    if (!row.tasks.every((_, index) => checked.has(String(index + 1)))) return "TASKS_INCOMPLETE";
    await client.query(
      "UPDATE evaluation_session SET status = 'TASKS_FINISHED', tasks_finished_at = clock_timestamp() WHERE id = $1",
      [row.sessionId],
    );
    return "TASKS_FINISHED";
  });
}

function readComments(input: unknown, length: number): (string | null)[] | null {
  if (input === undefined) return Array<string | null>(length).fill(null);
  if (!Array.isArray(input) || input.length !== length) return null;
  const comments: (string | null)[] = [];
  for (const value of input) {
    if (value !== null && (typeof value !== "string" || value.length > 2000 || value.includes("\0"))) return null;
    comments.push(value?.trim() || null);
  }
  return comments;
}

type SubmitResult = "SUBMITTED" | "TASKS_REQUIRED" | "CLOSED" | "UNAVAILABLE" | "INVALID";

export async function submitParticipantResponses(token: string, answers: unknown, comments?: unknown): Promise<SubmitResult> {
  if (!tokenFormat.test(token)) return "UNAVAILABLE";
  return transaction(async (client) => {
    const row = await findSession(client, token, true);
    if (!row) return "UNAVAILABLE";
    const status = participantStatus(row);
    if (status === "CREATED") return "TASKS_REQUIRED";
    if (status !== "TASKS_FINISHED") return status;
    try {
      validateAnswers(answers);
    } catch (error) {
      if (error instanceof RangeError || error instanceof TypeError) return "INVALID";
      throw error;
    }
    const notes = readComments(comments, answers.length);
    if (!notes) return "INVALID";
    const states = answers.map((answer) => {
      if (answer === null) return "MISSING";
      return answer === "NA" ? "NA" : "ANSWERED";
    });
    const values = answers.map((answer) => typeof answer === "number" ? answer : null);
    await client.query(
      `INSERT INTO item_response (session_id, item_number, response_state, value, comment)
       SELECT $1, position, state, value, comment FROM
         unnest($2::text[], $3::smallint[], $4::text[]) WITH ORDINALITY AS response(state, value, comment, position)`,
      [row.sessionId, states, values, notes],
    );
    await client.query(
      `UPDATE evaluation_session SET status = 'SUBMITTED', submitted_at = clock_timestamp(), scoring_version = $2
       WHERE id = $1`,
      [row.sessionId, SCORING_VERSION],
    );
    return "SUBMITTED";
  });
}
