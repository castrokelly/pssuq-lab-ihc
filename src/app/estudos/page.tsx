import Link from "next/link";
import { requireResearcher } from "@/server/researcher-auth";
import { listStudyDrafts } from "@/server/studies";
import StudyNavigation from "./study-navigation";

export const metadata = { title: "Meus estudos · PSSUQ Lab" };

export default async function StudiesPage() {
  const researcher = await requireResearcher();
  const studies = await listStudyDrafts(researcher.id);

  return (
    <main className="study-page">
      <StudyNavigation researcherName={researcher.displayName} />
      <div className="study-list-heading">
        <h1>Meus estudos</h1>
        <Link className="study-button" href="/estudos/novo">Novo estudo</Link>
      </div>
      <section aria-labelledby="drafts-heading">
        <h2 id="drafts-heading">Rascunhos</h2>
        {studies.length === 0 ? (
          <p>Você ainda não tem rascunhos. Selecione “Novo estudo” para cadastrar o sistema e as tarefas.</p>
        ) : (
          <ul className="study-list">
            {studies.map((study) => (
              <li key={study.id}>
                <Link href={`/estudos/${study.id}`}>{study.title}</Link>
                <span>{study.systemName} · Versão {study.systemVersion}</span>
                <time dateTime={study.createdAt.toISOString()}>
                  {study.createdAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
