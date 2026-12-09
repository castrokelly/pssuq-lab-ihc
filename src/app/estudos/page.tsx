import Link from "next/link";
import { requireResearcher } from "@/server/researcher-auth";
import { listStudies } from "@/server/studies";
import StudyNavigation from "./study-navigation";
import { studyStatus } from "./study-status";

export const metadata = { title: "Meus estudos · PSSUQ Lab" };

export default async function StudiesPage({ searchParams }: { searchParams: Promise<{ lista?: string; aviso?: string }> }) {
  const researcher = await requireResearcher();
  const { lista, aviso } = await searchParams;
  const archived = lista === "arquivados";
  const studies = (await listStudies(researcher.id)).filter(study => (study.status === "ARCHIVED") === archived);

  return (
    <main className="study-page">
      <StudyNavigation researcherName={researcher.displayName} />
      {aviso === "excluido" && <p role="status">Estudo excluído.</p>}
      {aviso === "revisar" && <p role="alert">O estudo mudou ou já foi removido. Confira a lista antes de continuar.</p>}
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
                <Link className="delete-link" href={`/estudos/${study.id}#excluir`} aria-label={`Excluir estudo: ${study.title}`}>Excluir estudo</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p><Link href="/estudos/piloto-pt-br">Ler a pré-tradução dos 16 itens para o piloto em português</Link></p>
    </main>
  );
}
