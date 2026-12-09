"use server";

import { revalidatePath } from "next/cache";
import { requireResearcher } from "@/server/researcher-auth";
import { getPool } from "@/server/db";
import { redirect } from "next/navigation";
import { deleteOwnedStudy } from "@/server/studies";

export async function deleteStudy(id: string, title: string, status: string, form: FormData) {
  const owner = await requireResearcher();
  if (form.get("confirmar") !== "excluir") return;
  const removed = await deleteOwnedStudy(owner.id, id, title, status);
  revalidatePath("/estudos");
  redirect(removed ? "/estudos?aviso=excluido" : "/estudos?aviso=revisar");
}

export async function changeStudyStatus(id: string, next: "CLOSED" | "ARCHIVED", form: FormData) {
  const owner = await requireResearcher();
  if (form.get("confirmar") !== "sim" || !["CLOSED", "ARCHIVED"].includes(next)) return;
  await getPool().query(
    `UPDATE study SET status = $3, closed_at = CASE WHEN $3 = 'CLOSED' THEN now() ELSE closed_at END
     WHERE id = $1 AND owner_id = $2 AND status = $4`,
    [id, owner.id, next, next === "CLOSED" ? "OPEN" : "CLOSED"]);
  revalidatePath(`/estudos/${id}`);
  revalidatePath("/estudos");
}
