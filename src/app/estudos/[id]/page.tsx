import { notFound } from "next/navigation";
import { requireResearcher } from "@/server/researcher-auth";
import { getStudyDraft } from "@/server/studies";
import StudyNavigation from "../study-navigation";

export const metadata = { title: "Rascunho do estudo · PSSUQ Lab" };

export default async function StudyPage({ params }: { params: Promise<{ id: string }> }) {
  const researcher = await requireResearcher();
  const { id } = await params;
  const study = await getStudyDraft(researcher.id, id);
  if (!study) notFound();

  return (
    <main className="study-page">
      <StudyNavigation researcherName={researcher.displayName} />
      <h1>{study.title}</h1>
      <p className="study-status">Rascunho · Coleta fechada</p>
      <dl className="study-details">
        <dt>Objetivo</dt>
        <dd>{study.objective}</dd>
        <dt>Sistema avaliado</dt>
        <dd>{study.systemName} · Versão {study.systemVersion}</dd>
        <dt>Tarefas da sessão</dt>
        <dd>
          <ol>{study.tasks.map((task, index) => <li key={index}>{task}</li>)}</ol>
        </dd>
        <dt>Informações ao participante</dt>
        <dd>{study.participationNotice}</dd>
      </dl>
    </main>
  );
}
