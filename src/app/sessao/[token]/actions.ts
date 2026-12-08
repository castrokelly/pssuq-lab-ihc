"use server";

import { refresh } from "next/cache";
import { finishParticipantTasks, submitParticipantResponses } from "@/server/participants";

export async function finishTasks(token: string, _previous: string, data: FormData): Promise<string> {
  try {
    const result = await finishParticipantTasks(token, data.getAll("task"));
    if (result === "TASKS_INCOMPLETE") return "Marque cada tarefa depois de terminar sua tentativa.";
  } catch {
    return "Não foi possível abrir o questionário. Tente novamente.";
  }
  refresh();
  return "";
}

export async function sendResponses(token: string, _previous: string, data: FormData): Promise<string> {
  if (data.get("confirm") !== "yes") return "Revise suas respostas e confirme o envio.";
  const answers = [];
  const comments = [];
  for (let number = 1; number <= 16; number++) {
    const choices = data.getAll(`answer-${number}`);
    const notes = data.getAll(`comment-${number}`);
    const choice = choices[0];
    if (choices.length !== 1 || typeof choice !== "string" || !/^(?:[1-7]|NA)?$/.test(choice)
        || notes.length !== 1 || typeof notes[0] !== "string") {
      return `Confira a resposta do item ${number} antes de enviar.`;
    }
    answers.push(choice === "" ? null : choice === "NA" ? "NA" : Number(choice));
    comments.push(notes[0] || null);
  }
  try {
    const result = await submitParticipantResponses(token, answers, comments);
    if (result === "INVALID") return "Confira as alternativas e o limite de 2.000 caracteres por comentário.";
  } catch {
    return "Não foi possível confirmar o recebimento. Tente enviar novamente. A sessão aceita um único envio.";
  }
  refresh();
  return "";
}
