"use server";

import { revalidatePath } from "next/cache";
import { requireResearcher } from "@/server/researcher-auth";
import { getPool } from "@/server/db";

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
