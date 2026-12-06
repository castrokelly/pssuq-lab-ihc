import Link from "next/link";
import { scorePSSUQ } from "../domain/pssuq.ts";
import { institution, team } from "../project.ts";

const score = scorePSSUQ([...Array(6).fill(1), ...Array(6).fill(2), 3, 3, 3, 7]);
const labels = { overall: "Geral", sysUse: "Utilidade do sistema", infoQual: "Qualidade da informação", intQual: "Qualidade da interface" } as const;

export default function Home() {
  return <main>
    <header className="project-header">
      <p><strong>{institution.name}</strong><br />{institution.program}<br />{institution.course}</p>
      <span className="eyebrow">Fundamentos da IHC</span>
      <h1>PSSUQ Lab</h1>
      <p className="lead">Prepare estudos de usabilidade com o PSSUQ versão 3.</p>
      <Link className="study-button" href="/estudos">Acessar meus estudos</Link>
    </header>
    <section aria-labelledby="team-heading">
      <h2 id="team-heading">Equipe da entrega</h2>
      <ul className="team">{team.map(({ name, email }) => <li key={email}>
        <span>{name}</span>
        <a href={`mailto:${email}`}>{email}</a>
      </li>)}</ul>
    </section>
    <section aria-labelledby="score-heading">
      <h2 id="score-heading">Exemplo de pontuação do PSSUQ</h2>
      <p>Resultado de uma resposta sintética aos 16 itens. Na escala de 1 a 7, um escore menor indica melhor usabilidade percebida.</p>
      <div className="cards">{Object.entries(labels).map(([key, label]) => <article key={key}>
        <h3>{label}</h3><strong className="number">{score[key as keyof typeof score].mean?.toLocaleString("pt-BR", { maximumFractionDigits: 3 })}</strong>
        <p>{score[key as keyof typeof score].nItems} itens</p>
      </article>)}</div>
    </section>
    <section><h2>Próximas entregas</h2><ol>
      <li>Conferir a redação canônica e congelar o instrumento.</li>
      <li>Abrir a coleta e aplicar o questionário após as tarefas do estudo.</li>
      <li>Persistir respostas no PostgreSQL e disponibilizar análise e exportação.</li>
    </ol></section>
    <footer>Material autoral: <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Instrumento: James R. Lewis e fontes indicadas na documentação.</footer>
  </main>;
}
