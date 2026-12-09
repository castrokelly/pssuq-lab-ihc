import Link from "next/link";
import { notFound } from "next/navigation";
import { requireResearcher } from "@/server/researcher-auth";
import { getStudy, listReviewedCatalogs } from "@/server/studies";
import { pilotCatalogId, pilotTitle } from "@/domain/pilot-pt-br";
import StudyNavigation from "../study-navigation";
import { studyStatus } from "../study-status";
import OpenForm from "./open-form";
import InviteForm from "./invite-form";
import { changeStudyStatus, deleteStudy } from "./status-action";
import styles from "./opening.module.css";

export const metadata = { title: "Ficha do estudo · PSSUQ Lab" };

const formatDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo",
});
const reviewDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short", timeZone: "America/Sao_Paulo",
});

function catalogLanguage(language: string) {
  if (language === "pt-BR") return pilotTitle;
  return language === "en" ? "inglês (en)" : language;
}

export default async function StudyPage({ params }: { params: Promise<{ id: string }> }) {
  const researcher = await requireResearcher();
  const { id } = await params;
  const study = await getStudy(researcher.id, id);
  if (!study) notFound();
  const isDraft = study.status === "DRAFT";
  const catalogs = isDraft ? await listReviewedCatalogs() : [];

  return (
    <main className="study-page">
      <StudyNavigation researcherName={researcher.displayName} />
      <h1>{study.title}</h1>
      <p className="study-status">{studyStatus[study.status]}{isDraft && " · Coleta fechada"}</p>
      {isDraft && <Link className="study-button" href={`/estudos/${study.id}/editar`}>Editar rascunho</Link>}
      {!isDraft && <Link className="study-button" href={`/estudos/${study.id}/resultados`}>Ver resultados</Link>}
      <dl className="study-details">
        <dt>Objetivo</dt>
        <dd>{study.objective}</dd>
        <dt>Sistema avaliado</dt>
        <dd>{study.systemName} · Versão {study.systemVersion}</dd>
        {study.systemUrl && <>
          <dt>Link do sistema avaliado</dt>
          <dd><a href={study.systemUrl} rel="noopener noreferrer" target="_blank">{study.systemUrl}</a> (abre em outra aba)</dd>
        </>}
        <dt>Tarefas da sessão</dt>
        <dd>
          <ol>{study.tasks.map((task, index) => <li key={index}>{task}</li>)}</ol>
        </dd>
        <dt>Informações ao participante</dt>
        <dd>{study.participationNotice}</dd>
      </dl>
      {isDraft ? (
        <section aria-labelledby="abertura">
          <h2 id="abertura">Abertura do estudo</h2>
          <OpenForm id={study.id} revision={study.revision} key={study.revision}>
            {catalogs.map((catalog) => (
              <label key={catalog.id} className={styles.catalog}>
                <input type="radio" name="catalogo" value={catalog.id} required />
                <span>
                  <strong>{catalog.instrumentVersion} · {catalogLanguage(catalog.language)}</strong>
                  <span>{catalog.sourceCitation}</span>
                  <small>Revisado em <time dateTime={catalog.reviewedAt.toISOString()}>{reviewDate.format(catalog.reviewedAt)}</time></small>
                </span>
              </label>
            ))}
            <label className={styles.catalog}>
              <input type="radio" name="catalogo" value={pilotCatalogId} required />
              <span>
                <strong>{pilotTitle}</strong>
                <span>Piloto 1 · Para testar a compreensão dos 16 itens. A equivalência com o original inglês ainda não foi avaliada.</span>
              </span>
            </label>
            <Link href="/estudos/piloto-pt-br" target="_blank" rel="noreferrer">Ler os 16 itens do piloto em outra aba</Link>
          </OpenForm>
        </section>
      ) : (
        <section aria-labelledby="protocolo">
          <h2 id="protocolo">Protocolo do estudo</h2>
          <dl className="study-details">
            {study.openedAt && <><dt>Abertura</dt><dd><time dateTime={study.openedAt.toISOString()}>{formatDate.format(study.openedAt)}</time> (Brasília)</dd></>}
            {study.snapshot && <>
              <dt>Instrumento</dt><dd>{study.snapshot.instrumentVersion} · {catalogLanguage(study.snapshot.language)}</dd>
              <dt>Fonte registrada</dt><dd>{study.snapshot.sourceCitation}</dd>
            </>}
          </dl>
        </section>
      )}
      {study.status === "OPEN" && <InviteForm studyId={study.id} />}
      {(study.status === "OPEN" || study.status === "CLOSED") && <section>
        <h2>{study.status === "OPEN" ? "Encerrar coleta" : "Arquivar estudo"}</h2>
        <form action={changeStudyStatus.bind(null, id, study.status === "OPEN" ? "CLOSED" : "ARCHIVED")}>
          <p>{study.status === "OPEN" ? "Ao encerrar, os convites pendentes deixam de aceitar envios. Os resultados continuam disponíveis." : "O estudo ficará na lista de arquivados, com acesso ao relatório e às exportações."}</p>
          <label><input name="confirmar" value="sim" type="checkbox" required /> {study.status === "OPEN" ? "Confirmo o encerramento da coleta" : "Confirmo o arquivamento"}</label>
          <p><button className={`study-button ${study.status === "OPEN" ? "study-close" : "study-archive"}`}>{study.status === "OPEN" ? "Encerrar coleta" : "Arquivar estudo"}</button></p>
        </form>
      </section>}
      <section id="excluir" className="study-delete-area">
        <h2>Excluir estudo</h2>
        <p>A exclusão de <strong>{study.title}</strong> apaga permanentemente seus convites, respostas e resultados.</p>
        <form action={deleteStudy.bind(null, id, study.title, study.status)}>
          <label><input name="confirmar" type="checkbox" value="excluir" required /> Confirmo a exclusão deste estudo e de seus dados</label>
          <p><button className="study-button study-delete">Excluir definitivamente</button></p>
        </form>
      </section>
    </main>
  );
}
