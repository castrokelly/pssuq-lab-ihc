"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import { confirmOpening } from "./open-action";

export default function OpenForm({ id, revision, children }: { id: string; revision: number; children: ReactNode }) {
  const [error, action, pending] = useActionState(confirmOpening.bind(null, id, revision), "");
  return (
    <form action={action}>
      <fieldset disabled={pending}>
        <legend>Escolha o idioma e a versão do instrumento para este estudo</legend>
        {children}
      </fieldset>
      <p>Ao abrir o estudo, você fixa o roteiro e o catálogo desta coleta e pode gerar um convite individual para cada participante.</p>
      {error && <p className="study-error" role="alert">{error}</p>}
      <div className="study-actions">
        {error ? (
          <a className="study-button" href={`/estudos/${id}`}>Reabrir ficha atualizada</a>
        ) : (
          <button className="study-button" type="submit" disabled={pending}>
            {pending ? "Abrindo…" : "Confirmar abertura do estudo"}
          </button>
        )}
      </div>
    </form>
  );
}
