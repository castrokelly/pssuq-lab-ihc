"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireResearcher } from "@/server/researcher-auth";
import { openStudy } from "@/server/studies";

const messages = {
  conflict: "O roteiro mudou desde que você abriu a ficha. Reabra o estudo e confira a versão atual antes de confirmar.",
  invalid_draft: "O roteiro está incompleto. Reabra a ficha e edite o rascunho para preencher os campos e as tarefas.",
  catalog_unavailable: "O catálogo selecionado está indisponível. Reabra a ficha para consultar os catálogos disponíveis.",
  unavailable: "Este rascunho está indisponível para abertura. Consulte a situação atual em Meus estudos.",
};

export async function confirmOpening(
  id: string, revision: number, _previous: string, formData: FormData,
): Promise<string> {
  const researcher = await requireResearcher();
  const catalogId = formData.get("catalogo");
  if (typeof catalogId !== "string" || !catalogId) return "Selecione o catálogo que será usado no estudo.";
  try {
    const result = await openStudy(researcher.id, id, revision, catalogId);
    if (result !== "opened") return messages[result];
  } catch {
    return "Não foi possível confirmar a abertura. Reabra a ficha para conferir a situação do estudo.";
  }
  revalidatePath("/estudos");
  revalidatePath(`/estudos/${id}`);
  revalidatePath(`/estudos/${id}/editar`);
  redirect(`/estudos/${id}`);
}
