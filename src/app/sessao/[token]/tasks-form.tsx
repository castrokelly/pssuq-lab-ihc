"use client";

import { useActionState, useEffect, useState } from "react";
import { finishTasks } from "./actions";
import styles from "./session.module.css";

export default function TasksForm({ token, progressKey, tasks }: { token: string; progressKey: string; tasks: string[] }) {
  const [error, action, pending] = useActionState(finishTasks.bind(null, token), "");
  const [checked, setChecked] = useState<Set<number>>(() => new Set());
  const storageKey = `pssuq:tasks:${progressKey}`;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const positions = saved.split(",").map(Number);
        setChecked(new Set(positions.filter((position) => Number.isInteger(position) && position >= 1 && position <= tasks.length)));
      }
    } catch {
      // Marking tasks still works when the browser disables storage.
    }
  }, [storageKey, tasks.length]);

  function markTask(position: number, marked: boolean) {
    const next = new Set(checked);
    if (marked) next.add(position);
    else next.delete(position);
    setChecked(next);
    try {
      sessionStorage.setItem(storageKey, [...next].join(","));
    } catch {
      // The current page keeps the selections in memory.
    }
  }

  return (
    <form action={action}>
      <p>Experimente cada tarefa no sistema avaliado. Marque a caixa quando terminar sua tentativa, mesmo que não tenha conseguido concluir a tarefa.</p>
      <ol className={styles.tasks}>
        {tasks.map((task, index) => {
          const number = index + 1;
          return (
            <li key={number}>
              <label>
                <input type="checkbox" name="task" value={number} checked={checked.has(number)} disabled={pending}
                  onChange={(event) => markTask(number, event.target.checked)} />
                <span>{task}</span>
              </label>
            </li>
          );
        })}
      </ol>
      <p className="study-hint" role="status">{checked.size} de {tasks.length} {tasks.length === 1 ? "tarefa marcada" : "tarefas marcadas"}.</p>
      {error && <p role="alert" className="study-error">{error}</p>}
      <button className="study-button" disabled={pending || checked.size !== tasks.length} type="submit">
        {pending ? "Abrindo questionário…" : "Responder ao PSSUQ"}
      </button>
    </form>
  );
}
