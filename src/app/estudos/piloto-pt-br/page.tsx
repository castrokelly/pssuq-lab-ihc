import Link from "next/link";
import { pilotContent, pilotSource } from "@/domain/pilot-pt-br";
import { requireResearcher } from "@/server/researcher-auth";
import StudyNavigation from "../study-navigation";

export const metadata = { title: "Pré-tradução para o piloto · PSSUQ Lab", robots: { index: false } };

export default async function PilotPreviewPage() {
  const researcher = await requireResearcher();
  const { instructions, scale, items } = pilotContent;
  return (
    <main className="study-page">
      <StudyNavigation researcherName={researcher.displayName} />
      <p className="eyebrow">PSSUQ v3 · Português brasileiro · Piloto 1</p>
      <h1>Pré-tradução para o piloto</h1>
      <p>Esta adaptação experimental serve para testar a compreensão da redação brasileira. A revisão que Kelly e Gotardo fizeram em 6 de dezembro se refere aos itens em inglês.</p>
      <h2>Instruções ao participante</h2>
      <p>{instructions}</p>
      <p><strong>{scale.min} · {scale.minLabel}</strong> a <strong>{scale.max} · {scale.maxLabel}</strong>. A opção “{scale.notApplicable}” fica fora da escala numérica.</p>
      <h2>Os 16 itens</h2>
      <ol>{items.map(({ number, text, note }) => (
        <li key={number}><p>{text}</p>{note && <p className="study-hint">{note}</p>}</li>
      ))}</ol>
      <p className="study-hint">{pilotSource} <a href="https://doi.org/10.1002/9781119636113.ch38">Consultar a fonte</a></p>
      <Link href="/estudos">Voltar a Meus estudos</Link>
    </main>
  );
}
