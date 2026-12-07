"use client";

export default function SessionError({ retry }: { retry: () => void }) {
  return (
    <main className="study-page">
      <h1>Sessão temporariamente indisponível</h1>
      <p>Tente carregar a sessão novamente.</p>
      <button className="study-button" type="button" onClick={retry}>Tentar novamente</button>
    </main>
  );
}
