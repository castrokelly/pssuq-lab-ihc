export type StudyDraftInput = {
  title: string;
  objective: string;
  systemName: string;
  systemVersion: string;
  tasks: string[];
  participationNotice: string;
};

export type StudyDraft = StudyDraftInput & { id: string; createdAt: Date; revision: number };
export type StudyDraftSummary = Pick<StudyDraft, "id" | "title" | "systemName" | "systemVersion" | "createdAt">;
export type StudyStatus = "DRAFT" | "OPEN" | "CLOSED" | "ARCHIVED";
export type StudySummary = StudyDraftSummary & { status: StudyStatus };
export type CatalogSummary = { id: string; instrumentVersion: string; language: string; sourceCitation: string };
export type ReviewedCatalog = CatalogSummary & { reviewedAt: Date };
export type Study = StudyDraft & {
  status: StudyStatus;
  openedAt: Date | null;
  snapshotId: string | null;
  snapshot: CatalogSummary | null;
};

export class StudyDraftValidationError extends Error {
  readonly field: keyof StudyDraftInput;

  constructor(field: keyof StudyDraftInput, message: string) {
    super(message);
    this.field = field;
  }
}

function requiredText(field: keyof StudyDraftInput, value: unknown, message: string): string {
  if (typeof value !== "string" || !value.trim() || value.includes("\0")) {
    throw new StudyDraftValidationError(field, message);
  }
  return value.trim();
}

export function validateStudyDraft(input: StudyDraftInput): StudyDraftInput {
  const title = requiredText("title", input.title, "Informe o título do estudo.");
  const objective = requiredText("objective", input.objective, "Descreva o objetivo do estudo.");
  const systemName = requiredText("systemName", input.systemName, "Informe o nome do sistema avaliado.");
  const systemVersion = requiredText("systemVersion", input.systemVersion, "Informe a versão do sistema avaliado.");
  const participationNotice = requiredText("participationNotice", input.participationNotice, "Inclua as orientações de participação.");
  if (!Array.isArray(input.tasks) || input.tasks.length === 0) {
    throw new StudyDraftValidationError("tasks", "Inclua ao menos uma tarefa.");
  }
  const tasks = Array.from(input.tasks, (task) => requiredText("tasks", task, "Descreva cada tarefa do estudo."));
  return { title, objective, systemName, systemVersion, tasks, participationNotice };
}
