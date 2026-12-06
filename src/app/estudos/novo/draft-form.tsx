"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { StudyDraftInput } from "@/domain/study";
import { saveDraft } from "./actions";

const fields: { name: keyof StudyDraftInput; label: string; rows?: number; help?: string }[] = [
  { name: "title", label: "Título do estudo" },
  { name: "objective", label: "Objetivo", rows: 3 },
  { name: "systemName", label: "Nome do sistema avaliado" },
  { name: "systemVersion", label: "Versão do sistema" },
  { name: "tasks", label: "Tarefas da sessão", rows: 4, help: "Escreva uma tarefa por linha, na ordem de execução." },
  { name: "participationNotice", label: "Informações ao participante", rows: 3 },
];

export default function DraftForm() {
  const [state, formAction, pending] = useActionState(saveDraft, { message: "" });
  return (
    <form className="study-form" action={formAction}>
      {fields.map(({ name, label, rows, help }) => {
        const invalid = state.field === name;
        const describedBy = [help && `${name}-help`, invalid && "draft-error"].filter(Boolean).join(" ");
        const props = {
          id: name,
          name,
          required: true,
          defaultValue: state.values?.[name] ?? "",
          "aria-invalid": invalid || undefined,
          "aria-describedby": describedBy || undefined,
        };
        return (
          <div key={name}>
            <label htmlFor={name}>{label}</label>
            {help && <p id={`${name}-help`} className="study-hint">{help}</p>}
            {rows ? <textarea {...props} rows={rows} /> : <input {...props} type="text" />}
          </div>
        );
      })}
      {state.message && <p id="draft-error" className="study-error" role="alert">{state.message}</p>}
      <div className="study-actions">
        <button className="study-button" type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Salvar rascunho"}
        </button>
        <Link href="/estudos">Voltar à lista</Link>
      </div>
    </form>
  );
}
