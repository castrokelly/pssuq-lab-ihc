import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { pilotTitle } from "@/domain/pilot-pt-br";
import { getParticipantSession } from "@/server/participants";
import { tokenHash } from "@/server/researcher-keys";
import TasksForm from "./tasks-form";
import Questionnaire from "./questionnaire";
import SystemPreview from "./system-preview";
import styles from "./session.module.css";

export const metadata: Metadata = {
  title: "Sessão de avaliação · PSSUQ Lab",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function SessionPage({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const session = await getParticipantSession(token);
  if (!session) notFound();

  if (session.status === "SUBMITTED") {
    return <main className="study-page"><h1>Respostas recebidas</h1><p>Sua participação foi registrada. Você já pode fechar esta página.</p></main>;
  }
  if (session.status === "CLOSED") {
    return <main className="study-page"><h1>Coleta encerrada</h1><p>O estudo já encerrou a coleta. Em caso de dúvida, fale com quem enviou o convite.</p></main>;
  }
  if (session.status === "TASKS_FINISHED") {
    return (
      <main className="study-page">
        <p className="eyebrow">{session.title}</p>
        <h1>Questionário PSSUQ</h1>
        <SystemPreview systemName={session.systemName} systemVersion={session.systemVersion} systemUrl={session.systemUrl} />
        {session.language === "pt-BR" && <p className="study-status">{pilotTitle} · Piloto 1</p>}
        <p className="study-hint">PSSUQ v3 · James R. Lewis. Fonte do instrumento: {session.sourceCitation}</p>
        <Questionnaire token={token} language={session.language} instrument={session.instrument} />
      </main>
    );
  }

  return (
    <main className="study-page">
      <p className="eyebrow">Sessão de avaliação</p>
      <h1>{session.title}</h1>
      <SystemPreview systemName={session.systemName} systemVersion={session.systemVersion} systemUrl={session.systemUrl} />
      <section aria-labelledby="participacao">
        <h2 id="participacao">Sua participação</h2>
        <p className={styles.prose}>{session.objective}</p>
        <p className={styles.prose}>{session.participationNotice}</p>
        <p>O estudo avalia o sistema. Depois das tarefas, você responderá a 16 afirmações {session.language === "pt-BR" ? "em português brasileiro. Este estudo usa a pré-tradução experimental do PSSUQ." : "em inglês."}</p>
      </section>
      <section aria-labelledby="tarefas">
        <h2 id="tarefas">Tarefas no sistema</h2>
        <TasksForm key={token} token={token} progressKey={tokenHash(token)} tasks={session.tasks} />
      </section>
    </main>
  );
}
