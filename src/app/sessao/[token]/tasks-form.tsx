"use client";

import { useActionState } from "react";
import { finishTasks } from "./actions";

export default function TasksForm({ token }: { token: string }) {
  const [error, action, pending] = useActionState(finishTasks.bind(null, token), "");
  return (
    <form action={action}>
      <p>Quando terminar as tentativas, avance para o questionário, mesmo que alguma tarefa tenha ficado incompleta.</p>
      {error && <p role="alert" className="study-error">{error}</p>}
      <button className="study-button" disabled={pending} type="submit">
        {pending ? "Abrindo questionário…" : "Concluí ou encerrei as tentativas"}
      </button>
    </form>
  );
}
