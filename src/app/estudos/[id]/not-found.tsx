import Link from "next/link";

export default function StudyNotFound() {
  return (
    <main className="study-page">
      <h1>Rascunho indisponível</h1>
      <p>Confira os estudos disponíveis na sua conta.</p>
      <Link className="study-button" href="/estudos">Ver meus estudos</Link>
    </main>
  );
}
