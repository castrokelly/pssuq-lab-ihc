import Link from "next/link";

export default function StudyNavigation({ researcherName }: { researcherName: string }) {
  return (
    <header className="study-navigation">
      <nav aria-label="Área de pesquisa">
        <Link href="/">PSSUQ Lab</Link>
        <Link href="/estudos">Meus estudos</Link>
      </nav>
      <form action="/sair" method="post">
        <span>{researcherName}</span>
        <button className="study-link-button" type="submit">Sair</button>
      </form>
    </header>
  );
}
