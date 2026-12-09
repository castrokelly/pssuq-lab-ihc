import { requireResearcher } from "@/server/researcher-auth";
import { getStudy } from "@/server/studies";
import { getStudyResults } from "@/server/study-results";
import { SCALES, type ScaleName } from "@/domain/pssuq";

function csvCell(value: string | number | null) {
  let text = String(value ?? "");
  if (/^\s*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const researcher = await requireResearcher();
  const { id } = await params;
  const study = await getStudy(researcher.id, id);
  if (!study || study.status === "DRAFT") return new Response(null, { status: 404 });
  const format = new URL(request.url).searchParams.get("formato");
  if (format !== "csv" && format !== "json") return new Response(null, { status: 400 });
  const report = await getStudyResults(researcher.id, id);
  const header = { "Cache-Control": "private, no-store", "Content-Disposition": `attachment; filename="pssuq-${id}.${format}"` };
  const { snapshot } = study;
  if (format === "json") return Response.json({
    study_id: id, title: study.title, system: study.systemName, system_version: study.systemVersion,
    instrument: snapshot, scales: report.scales, submissions: report.submissions,
  }, { headers: header });
  const numbers = Array.from({length: 16}, (_, i) => String(i + 1).padStart(2, "0"));
  const scales = Object.keys(SCALES) as ScaleName[];
  const rows = [
    ["study_id","session_id","instrument_version","language","snapshot_sha256","scoring_version","submitted_at",
      ...numbers.map(n => "q" + n), ...scales, ...numbers.map(n => "comment_q" + n)],
    ...report.submissions.map(s => [id, s.session_id, snapshot?.instrumentVersion ?? "", snapshot?.language ?? "",
      s.content_sha256, s.scoring_version, s.submitted_at.toISOString(), ...s.answers,
      ...scales.map(k => s.scores[k].mean), ...s.comments]),
  ];
  return new Response("\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n",
    { headers: { ...header, "Content-Type": "text/csv; charset=utf-8" } });
}
