import Link from "next/link";
import { requireResearcher } from "@/server/researcher-auth";
import { listStudies } from "@/server/studies";
import StudyNavigation from "./study-navigation";
import { studyStatus } from "./study-status";

export const metadata = { title: "Meus estudos · PSSUQ Lab" };

export default async function StudiesPage({ searchParams }: { searchParams: Promise<{ lista?: string }> }) {
  const researcher = await requireResearcher();
  const archived = (await searchParams).lista === "arquivados";
  const studies = (await listStudies(researcher.id)).filter(study => (study.status === "ARCHIVED") === archived);

  return (
    <main className="study-page">
      <StudyNavigation researcherName={researcher.displayName} />
      <div className="study-list-heading">
        <h1>{archived ? "Estudos arquivados" : "Meus estudos"}</h1>
        <Link className="study-button" href="/estudos/novo">Novo estudo</Link>
      </div>
      <Link href={archived ? "/estudos" : "/estudos?lista=arquivados"}>{archived ? "Voltar a Meus estudos" : "Ver estudos arquivados"}</Link>
      <section aria-label="Estudos cadastrados">
        {studies.length === 0 ? (
          <p>{archived ? "Nenhum estudo arquivado." : "Nenhum estudo nesta lista. Selecione “Novo estudo” para cadastrar o sistema e as tarefas."}</p>
        ) : (
          <ul className="study-list">
            {studies.map((study) => (
              <li key={study.id}>
                <Link href={`/estudos/${study.id}`}>{study.title}</Link>
                <span><strong className="study-status">{studyStatus[study.status]}</strong> · {study.systemName} · Versão {study.systemVersion}</span>
                <time dateTime={study.createdAt.toISOString()}>
                  {study.createdAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p><Link href="/estudos/piloto-pt-br">Ler a pré-tradução dos 16 itens para o piloto em português</Link></p>
    </main>
  );
}
