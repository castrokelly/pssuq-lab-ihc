"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { StudyDraftValidationError, type StudyDraftInput } from "@/domain/study";
import { requireResearcher } from "@/server/researcher-auth";
import { createStudyDraft } from "@/server/studies";

export type DraftFormState = {
  message: string;
  field?: keyof StudyDraftInput;
  values?: Record<keyof StudyDraftInput, string>;
};

export async function saveDraft(_previous: DraftFormState, formData: FormData): Promise<DraftFormState> {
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
    tasks: textField("tasks"),
    participationNotice: textField("participationNotice"),
  };
  const tasks = values.tasks.split(/\r?\n/).map((task) => task.trim()).filter(Boolean);
  let studyId: string;
  try {
    studyId = await createStudyDraft(researcher.id, { ...values, tasks });
  } catch (error) {
    if (error instanceof StudyDraftValidationError) {
      return { values, field: error.field, message: error.message };
    }
    return { values, message: "Não foi possível confirmar o salvamento. Confira a lista de estudos antes de tentar novamente." };
  }
  revalidatePath("/estudos");
  redirect(`/estudos/${studyId}`);
}
