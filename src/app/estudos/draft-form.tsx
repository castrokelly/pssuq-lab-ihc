"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { StudyDraft, StudyDraftInput } from "@/domain/study";
import { saveDraft } from "./draft-actions";

const fields: { name: keyof StudyDraftInput; label: string; rows?: number; help?: string }[] = [
  { name: "title", label: "Título do estudo" },
  { name: "objective", label: "Objetivo", rows: 3 },
  { name: "systemName", label: "Nome do sistema avaliado" },
  { name: "systemVersion", label: "Versão do sistema" },
  { name: "systemUrl", label: "Link do sistema avaliado (opcional)", help: "Use o endereço do app, site ou protótipo que o participante vai avaliar." },
  { name: "tasks", label: "Tarefas da sessão", rows: 4, help: "Escreva uma tarefa por linha, na ordem de execução." },
  { name: "participationNotice", label: "Informações ao participante", rows: 3 },
];

export default function DraftForm({ draft }: { draft?: StudyDraft }) {
  const target = draft ? { id: draft.id, revision: draft.revision } : null;
  const [state, formAction, pending] = useActionState(saveDraft.bind(null, target), { message: "" });
  const values = state.values ?? (draft && { ...draft, tasks: draft.tasks.join("\n") });
  return (
    <form className="study-form" action={formAction}>
      {fields.map(({ name, label, rows, help }) => {
        const invalid = state.field === name;
        const describedBy = [help && `${name}-help`, invalid && "draft-error"].filter(Boolean).join(" ");
        const props = {
          id: name,
          name,
          required: name !== "systemUrl",
          defaultValue: values?.[name] ?? "",
          "aria-invalid": invalid || undefined,
          "aria-describedby": describedBy || undefined,
        };
        return (
          <div key={name}>
            <label htmlFor={name}>{label}</label>
            {help && <p id={`${name}-help`} className="study-hint">{help}</p>}
            {rows ? <textarea {...props} rows={rows} /> : <input {...props} type={name === "systemUrl" ? "url" : "text"} />}
          </div>
        );
      })}
      {state.message && <p id="draft-error" className="study-error" role="alert">{state.message}</p>}
      <div className="study-actions">
        {state.recovery === "reopen" && draft && (
          <a className="study-button" href={`/estudos/${draft.id}/editar`} target="_blank" rel="noopener">
            Abrir versão atual em outra aba
          </a>
        )}
        {!state.recovery && (
          <button className="study-button" type="submit" disabled={pending}>
            {pending ? "Salvando…" : draft ? "Salvar alterações" : "Salvar rascunho"}
          </button>
        )}
        {draft && !state.recovery ? <Link href={`/estudos/${draft.id}`}>Voltar ao rascunho</Link> : <Link href="/estudos">Voltar à lista</Link>}
      </div>
    </form>
  );
}
