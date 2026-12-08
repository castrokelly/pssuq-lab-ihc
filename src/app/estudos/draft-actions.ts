"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { StudyDraftValidationError, type StudyDraftInput } from "@/domain/study";
import { requireResearcher } from "@/server/researcher-auth";
import { createStudyDraft, updateStudyDraft } from "@/server/studies";

export type DraftFormState = {
  message: string;
  field?: keyof StudyDraftInput;
  values?: Record<keyof StudyDraftInput, string>;
  recovery?: "reopen" | "list";
};

export async function saveDraft(
  target: { id: string; revision: number } | null,
  _previous: DraftFormState,
  formData: FormData,
): Promise<DraftFormState> {
  const researcher = await requireResearcher();
  function textField(name: keyof StudyDraftInput) {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  }
  const values = {
    title: textField("title"),
    objective: textField("objective"),
    systemName: textField("systemName"),
    systemVersion: textField("systemVersion"),
    systemUrl: textField("systemUrl"),
    tasks: textField("tasks"),
    participationNotice: textField("participationNotice"),
  };
  const tasks = values.tasks.split(/\r?\n/).map((task) => task.trim()).filter(Boolean);
  const input = { ...values, tasks, systemUrl: formData.has("systemUrl") ? values.systemUrl : undefined };
  let studyId: string;
  try {
    if (target === null) {
      studyId = await createStudyDraft(researcher.id, input);
    } else {
      const outcome = await updateStudyDraft(researcher.id, target.id, target.revision, input);
      if (outcome === "conflict") {
        return {
          values,
          recovery: "reopen",
          message: "Este rascunho foi alterado desde que você o abriu. Abra a versão atual em outra aba e compare os campos antes de reaplicar suas alterações.",
        };
      }
      if (outcome === "unavailable") {
        return { values, recovery: "list", message: "Rascunho indisponível para edição. Consulte os estudos disponíveis na sua conta." };
      }
      studyId = target.id;
    }
  } catch (error) {
    if (error instanceof StudyDraftValidationError) {
      return { values, field: error.field, message: error.message };
    }
    return { values, message: "Não foi possível confirmar o salvamento. Confira a lista de estudos antes de tentar novamente." };
  }
  revalidatePath("/estudos");
  if (target) {
    revalidatePath(`/estudos/${studyId}`);
    revalidatePath(`/estudos/${studyId}/editar`);
  }
  redirect(`/estudos/${studyId}`);
}
