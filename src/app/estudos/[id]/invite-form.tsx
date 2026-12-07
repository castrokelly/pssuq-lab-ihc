"use client";

import { useActionState, useRef, useState } from "react";
import { generateInvite, type InviteResult } from "./invite-action";

function InviteLink({ path }: { path: string }) {
  const link = useRef<HTMLAnchorElement>(null);
  const [message, setMessage] = useState("");

  async function copyLink() {
    if (!link.current) return;
    try {
      await navigator.clipboard.writeText(link.current.href);
      setMessage("Link copiado.");
    } catch {
      setMessage("Use a opção de copiar endereço do link no seu navegador.");
    }
  }

  return (
    <div>
      <p>Envie este link a uma única pessoa. Copie-o antes de sair da ficha ou gerar outro convite.</p>
      <div className="study-actions">
        <a href={path} ref={link} rel="noreferrer">Link individual do participante</a>
        <button type="button" className="study-link-button" onClick={copyLink}>Copiar link</button>
      </div>
      <span role="status">{message}</span>
    </div>
  );
}

export default function InviteForm({ studyId }: { studyId: string }) {
  const [result, action, pending] = useActionState<InviteResult, FormData>(generateInvite.bind(null, studyId), {});
  return (
    <section aria-labelledby="convites">
      <h2 id="convites">Convidar participantes</h2>
      <p>Cada convite abre uma sessão para realizar as tarefas e responder ao PSSUQ em inglês.</p>
      <form action={action}>
        <button className="study-button" type="submit" disabled={pending}>
          {pending ? "Gerando convite…" : result.path ? "Gerar outro convite individual" : "Gerar convite individual"}
        </button>
      </form>
      {result.error && <p role="alert" className="study-error">{result.error}</p>}
      {result.path && <InviteLink key={result.path} path={result.path} />}
    </section>
  );
}
