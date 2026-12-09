import { summarizeStudy, type Answer } from "../domain/pssuq.ts";
import { getPool } from "./db.ts";

type ResultRow = {
  id: string; status: string; item: number | null; state: string | null; value: number | null; comment: string | null;
};

export async function getStudyResults(owner: string, study: string) {
  const { rows } = await getPool().query<ResultRow>(
    `SELECT e.id, e.status, r.item_number AS item, r.response_state AS state, r.value, r.comment
     FROM study s JOIN evaluation_session e ON e.study_id = s.id
     LEFT JOIN item_response r ON r.session_id = e.id AND e.status = 'SUBMITTED'
     WHERE s.owner_id = $1 AND s.id = $2 ORDER BY e.id, r.item_number`, [owner, study]);
  const sessions = new Map<string, string>();
  const answers = new Map<string, Answer[]>();
  const items = Array.from({ length: 16 }, (_, index) => ({
    number: index + 1, numeric: 0, sum: 0, na: 0, missing: 0, comments: [] as string[],
  }));
  for (const row of rows) {
    sessions.set(row.id, row.status);
    if (row.status !== "SUBMITTED" || row.item === null) continue;
    const item = items[row.item - 1];
    const response = answers.get(row.id) ?? [];
    response[row.item - 1] = row.state === "NA" ? "NA" : row.value;
    answers.set(row.id, response);
    if (row.value !== null) { item.numeric++; item.sum += row.value; }
    else if (row.state === "NA") item.na++;
    else item.missing++;
    if (row.comment) item.comments.push(row.comment);
  }
  const statuses = [...sessions.values()];
  return { invited: sessions.size, submitted: statuses.filter(s => s === "SUBMITTED").length,
    pending: statuses.filter(s => s === "TASKS_FINISHED").length, items, scales: summarizeStudy([...answers.values()]) };
}
