import assert from "node:assert/strict";
import { test } from "node:test";
import { StudyDraftValidationError, validateStudyDraft } from "../src/domain/study.ts";

const draft = {
  title: " Estudo do catálogo ",
  objective: "Avaliar a busca.",
  systemName: "Catálogo",
  systemVersion: "1.0",
  tasks: [" Buscar um livro. ", "Abrir a ficha."],
  participationNotice: "Consulte o catálogo para realizar as tarefas.",
};

test("rascunho preserva a ordem das tarefas e remove espaços externos", () => {
  assert.deepEqual(validateStudyDraft(draft), {
    ...draft,
    title: "Estudo do catálogo",
    tasks: ["Buscar um livro.", "Abrir a ficha."],
  });
});

test("rascunho identifica campos incompletos e tarefas inválidas", () => {
  for (const field of ["title", "objective", "systemName", "systemVersion", "participationNotice"] as const) {
    for (const value of ["  ", "\0", null]) {
      assert.throws(() => validateStudyDraft({ ...draft, [field]: value }), (error: unknown) =>
        error instanceof StudyDraftValidationError && error.field === field);
    }
  }
  for (const tasks of [[], [""], ["Tarefa", "  "], Array<string>(1)]) {
    assert.throws(() => validateStudyDraft({ ...draft, tasks }), (error: unknown) =>
      error instanceof StudyDraftValidationError && error.field === "tasks");
  }
});
