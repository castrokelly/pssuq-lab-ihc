import { summarizeStudy, scorePSSUQ, type Answer } from "../domain/pssuq.ts";
import { getPool } from "./db.ts";

type ResultRow = {
  submitted_at: Date; scoring_version: string; content_sha256: string;
  id: string; status: string; item: number | null; state: string | null; value: number | null; comment: string | null;
};

export async function getStudyResults(owner: string, study: string) {
  const { rows } = await getPool().query<ResultRow>(
    `SELECT e.id, e.status, e.submitted_at, e.scoring_version, i.content_sha256, r.item_number AS item, r.response_state AS state, r.value, r.comment
     FROM study s JOIN evaluation_session e ON e.study_id = s.id
     JOIN instrument_snapshot i ON i.id = s.snapshot_id
     LEFT JOIN item_response r ON r.session_id = e.id AND e.status = 'SUBMITTED'
     WHERE s.owner_id = $1 AND s.id = $2 ORDER BY e.id, r.item_number`, [owner, study]);
  const sessions = new Map<string, string>();
  const answers = new Map<string, Answer[]>();
  const metadata = new Map<string, Pick<ResultRow, "submitted_at" | "scoring_version" | "content_sha256"> & { comments: (string | null)[] }>();
  const items = Array.from({ length: 16 }, (_, index) => ({
    number: index + 1, numeric: 0, sum: 0, na: 0, missing: 0, counts: Array<number>(7).fill(0), comments: [] as string[],
  }));
  for (const row of rows) {
    sessions.set(row.id, row.status);
    if (row.status !== "SUBMITTED" || row.item === null) continue;
    const item = items[row.item - 1];
    const response = answers.get(row.id) ?? [];
    response[row.item - 1] = row.state === "NA" ? "NA" : row.value;
    answers.set(row.id, response);
    let details = metadata.get(row.id);
    if (!details) {
      details = { submitted_at: row.submitted_at, scoring_version: row.scoring_version, content_sha256: row.content_sha256, comments: Array(16).fill(null) };
      metadata.set(row.id, details);
    }
    details.comments[row.item - 1] = row.comment;
    if (row.value !== null) { item.numeric++; item.sum += row.value; item.counts[row.value - 1]++; }
    else if (row.state === "NA") item.na++;
    else item.missing++;
    if (row.comment) item.comments.push(row.comment);
  }
  const statuses = [...sessions.values()];
  const submissions = [...answers].map(([id, values]) => ({
    session_id: id, ...metadata.get(id)!, answers: values, scores: scorePSSUQ(values),
  }));
  return { submissions, invited: sessions.size, submitted: statuses.filter(s => s === "SUBMITTED").length,
    pending: statuses.filter(s => s === "TASKS_FINISHED").length, items, scales: summarizeStudy([...answers.values()]) };
}
