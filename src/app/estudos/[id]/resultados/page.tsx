import Link from "next/link";
import { notFound } from "next/navigation";
import { requireResearcher } from "@/server/researcher-auth";
import { getStudy } from "@/server/studies";
import { getStudyResults } from "@/server/study-results";
import { SCALES, type ScaleName } from "@/domain/pssuq";
import StudyNavigation from "../../study-navigation";
import styles from "./report.module.css";
import PrintReport from "./print-report";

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
  return <main className={`study-page ${styles.report}`}>
    <div className={styles.controls}>
    <StudyNavigation researcherName={researcher.displayName} />
    <Link href={`/estudos/${id}`}>Voltar à ficha do estudo</Link>
    </div>
    <h1>Resultados do estudo</h1>
    <div className={`study-actions ${styles.controls}`}><a href={`/estudos/${id}/exportar?formato=csv`}>Baixar CSV</a><a href={`/estudos/${id}/exportar?formato=json`}>Baixar JSON</a><PrintReport /></div>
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
    <details data-distribution className={styles.distribution} open><summary>Distribuição das respostas por item</summary>
      <p>Cada segmento representa a proporção daquela resposta entre os envios, em ordem de 1 a 7, NA e branco.</p>
      <div aria-hidden="true">{report.items.map(i => <div className={styles.barRow} key={i.number}><span>Q{i.number}</span><div className={styles.bar}>
        {[...i.counts,i.na,i.missing].map((n,j) => n > 0 && <span key={j} style={{flex:n, backgroundColor: ["#164437","#296348","#447e53","#8a8843","#b67d3a","#b75738","#913631","#697683","#d4d5d6"][j]}} title={`${j < 7 ? j + 1 : j === 7 ? "NA" : "Branco"} · ${n}`}>{j < 7 ? j + 1 : j === 7 ? "NA" : "B"}</span>)}
      </div></div>)}</div>
      <div className={styles.scroll} tabIndex={0} role="region" aria-label="Frequências por alternativa"><table><caption>Quantidade de respostas por alternativa</caption><thead><tr>{["Item","1","2","3","4","5","6","7","NA","Branco"].map(s => <th key={s}>{s}</th>)}</tr></thead><tbody>
        {report.items.map(i => <tr key={i.number}><th scope="row">{i.number}</th>{[...i.counts,i.na,i.missing].map((n,j) => <td key={j}>{n}</td>)}</tr>)}</tbody></table></div>
    </details>
    <h2>Comentários</h2>
    {report.items.some(i => i.comments.length) ? report.items.filter(i => i.comments.length).map(i => <div key={i.number}><strong>Item {i.number}</strong><ul>{i.comments.map((comment,index) => <li key={index}>{comment}</li>)}</ul></div>) : <p>Nenhum comentário nas respostas enviadas.</p>}
  </main>;
}
