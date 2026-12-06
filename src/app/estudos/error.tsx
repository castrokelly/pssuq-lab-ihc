"use client";

import Link from "next/link";

export default function StudiesError({ retry }: { retry: () => void }) {
  return (
    <main className="study-page">
      <h1>Área de estudos indisponível</h1>
      <p>Ocorreu um erro ao carregar os estudos.</p>
      <div className="study-actions">
        <button className="study-button" onClick={retry}>Tentar novamente</button>
        <Link href="/">Ir para o início</Link>
      </div>
    </main>
  );
}
