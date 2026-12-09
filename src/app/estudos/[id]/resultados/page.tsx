import Link from "next/link";
import { notFound } from "next/navigation";
import { requireResearcher } from "@/server/researcher-auth";
import { getStudy } from "@/server/studies";
import { getStudyResults } from "@/server/study-results";
import { SCALES, type ScaleName } from "@/domain/pssuq";
import StudyNavigation from "../../study-navigation";
import styles from "./report.module.css";

export const metadata = { title: "Resultados do estudo · PSSUQ Lab", robots: { index: false } };
const names = { overall: "Geral", sysUse: "Utilidade do sistema", infoQual: "Qualidade da informação", intQual: "Qualidade da interface" };
const format = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const score = (n: number | null) => n === null ? "—" : format.format(n);

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const researcher = await requireResearcher();
  const { id } = await params;
  const study = await getStudy(researcher.id, id);
  if (!study || study.status === "DRAFT") notFound();
  const report = await getStudyResults(researcher.id, id);
  const overall = report.scales.overall;
  return <main className="study-page">
    <StudyNavigation researcherName={researcher.displayName} />
    <Link href={`/estudos/${id}`}>Voltar à ficha do estudo</Link>
    <h1>Resultados do estudo</h1>
    <p><strong>{study.title}</strong> · {study.systemName} · Versão {study.systemVersion} · {study.status} · {study.snapshot?.language}</p>
    <p>Convites gerados: {report.invited}. No questionário, sem envio: {report.pending}. Respostas enviadas: {report.submitted}.</p>
    <section className={styles.summary}>
      <h2>Resultado final · Escore geral</h2>
      <strong className={styles.score}>{overall.mean === null ? "Sem escore calculável" : score(overall.mean) + " / 7"}</strong>
      <p>{overall.n === 1 ? "Este resultado descreve uma única pessoa. O desvio padrão amostral requer pelo menos duas." : `Participantes com escore calculável: ${overall.n}.`}</p>
      <p>Valores menores indicam percepção mais favorável. O PSSUQ e o protocolo do projeto não estabelecem uma nota mínima de aprovação. A média histórica de 2,82 serve como referência da amostra publicada pelos autores. <a href="https://doi.org/10.1002/9781119636113.ch38">Lewis e Sauro, tabela 4</a>.</p>
      {study.snapshot?.language === "pt-BR" && <p>Este estudo usa a pré-tradução experimental brasileira. Sua equivalência com o original inglês ainda precisa ser avaliada.</p>}
    </section>
    <h2>Escores por escala</h2>
    <p>A média dá peso igual a cada pessoa com escore calculável. NA e itens em branco ficam fora do denominador.</p>
    <div className={styles.scroll} tabIndex={0} role="region" aria-label="Escores por escala"><table><thead><tr>
      {["Escala", "Pessoas", "Média", "DP amostral", "Numéricas", "NA", "Brancos"].map(label => <th key={label}>{label}</th>)}
    </tr></thead><tbody>{(Object.keys(SCALES) as ScaleName[]).map(key => {
      const scale = report.scales[key], items = SCALES[key].map(n => report.items[n - 1]);
      return <tr key={key}><th scope="row">{names[key]}</th><td>{scale.n}</td><td>{score(scale.mean)}</td><td>{score(scale.sd)}</td>
        {(["numeric","na","missing"] as const).map(field => <td key={field}>{items.reduce((sum, item) => sum + item[field], 0)}</td>)}</tr>;
    })}</tbody></table></div>
    <h2>Respostas por item</h2>
    <div className={styles.scroll} tabIndex={0} role="region" aria-label="Respostas por item"><table><thead><tr>
      {["Item","Numéricas","Média","NA","Brancos","Comentários"].map(label => <th key={label}>{label}</th>)}
    </tr></thead><tbody>{report.items.map(i => <tr key={i.number}><th scope="row">{i.number}</th><td>{i.numeric}</td><td>{score(i.numeric ? i.sum / i.numeric : null)}</td><td>{i.na}</td><td>{i.missing}</td><td>{i.comments.length}</td></tr>)}</tbody></table></div>
    <h2>Comentários</h2>
    {report.items.some(i => i.comments.length) ? report.items.filter(i => i.comments.length).map(i => <div key={i.number}><strong>Item {i.number}</strong><ul>{i.comments.map((comment,index) => <li key={index}>{comment}</li>)}</ul></div>) : <p>Nenhum comentário nas respostas enviadas.</p>}
  </main>;
}
