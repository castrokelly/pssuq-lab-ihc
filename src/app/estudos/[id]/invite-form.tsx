"use client";

import { useActionState, useId, useRef, useState } from "react";
import { MAX_INVITES_PER_BATCH } from "@/domain/participant-invites";
import { generateInvites } from "./invite-action";
import styles from "./invite-form.module.css";

const invitationText = "Você recebeu um convite individual para participar de uma avaliação de usabilidade. Abra o link para ver as tarefas e responder ao questionário.";

function InviteLink({ path, number }: { path: string; number: number }) {
  const link = useRef<HTMLAnchorElement>(null);
  const urlId = useId();
  const [message, setMessage] = useState("");
  const [shareUrl, setShareUrl] = useState("");

  async function copyLink() {
    const url = link.current?.href;
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setMessage(`Link do convite ${number} copiado.`);
    } catch {
      setShareUrl(url);
      setMessage("Selecione e copie o endereço abaixo.");
    }
  }

  async function shareLink() {
    const url = link.current?.href;
    if (!url) return;
    setMessage("");
    const invitation = { title: "Convite para avaliação de usabilidade", text: invitationText, url };
    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare(invitation))) {
        await navigator.share(invitation);
        return;
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
    setShareUrl(url);
    setMessage("Envie por e-mail ou copie o endereço para uma conversa individual.");
  }

  return (
    <li>
      <div className={styles.row}>
        <strong>Convite {number}</strong>
        <div className={styles.actions}>
          <button type="button" className="study-link-button" aria-label={`Compartilhar convite ${number}`} onClick={shareLink}>Compartilhar</button>
          <button type="button" className="study-link-button" aria-label={`Copiar link do convite ${number}`} onClick={copyLink}>Copiar link</button>
          <a href={path} ref={link} target="_blank" rel="noreferrer" aria-label={`Abrir convite ${number} em outra aba`}>Abrir</a>
        </div>
      </div>
      <p className="study-hint" role="status">{message}</p>
      {shareUrl && <div className={styles.share}>
        <label htmlFor={urlId}>Endereço do convite {number}</label>
        <input id={urlId} type="url" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} />
        <a href={`mailto:?subject=${encodeURIComponent("Convite para avaliação de usabilidade")}&body=${encodeURIComponent(invitationText + "\n\n" + shareUrl)}`}>Compartilhar por e-mail</a>
      </div>}
    </li>
  );
}

type InviteList = { paths: string[]; added: number; error?: string };

export default function InviteForm({ studyId }: { studyId: string }) {
  const [result, action, pending] = useActionState<InviteList, FormData>(async (previous, form) => {
    const batch = await generateInvites(studyId, form);
    if ("error" in batch) return { paths: previous.paths, added: 0, error: batch.error };
    return { paths: [...previous.paths, ...batch.paths], added: batch.paths.length };
  }, { paths: [], added: 0 });

  return (
    <section aria-labelledby="convites">
      <h2 id="convites">Convidar participantes</h2>
      <p>Escolha quantas pessoas deseja convidar. Cada uma recebe um link exclusivo para realizar as tarefas e responder ao PSSUQ.</p>
      <form className={styles.form} action={action}>
        <label htmlFor="quantidade-convites">Quantidade de convites</label>
        <div className={styles.actions}>
          <input id="quantidade-convites" type="number" name="quantidade" defaultValue={1}
            min={1} max={MAX_INVITES_PER_BATCH} step={1} required aria-describedby="limite-convites" />
          <button className="study-button" type="submit" disabled={pending}>{pending ? "Gerando…" : "Gerar convites"}</button>
        </div>
        <p className="study-hint" id="limite-convites">De 1 a {MAX_INVITES_PER_BATCH} por vez.</p>
      </form>
      {result.error && <p role="alert" className="study-error">{result.error}</p>}
      <p role="status" className="study-status">
        {result.added > 0 && (result.added === 1 ? "1 convite gerado." : `${result.added} convites gerados.`)}
      </p>
      {result.paths.length > 0 && <>
        <p>Compartilhe cada convite com uma única pessoa. Copie ou distribua os links antes de sair ou recarregar a ficha.</p>
        <ol className={styles.invites} aria-label="Convites individuais">
          {result.paths.map((path, index) => <InviteLink key={path} path={path} number={index + 1} />)}
        </ol>
      </>}
    </section>
  );
}
