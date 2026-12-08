"use server";

import { isValidInviteCount, MAX_INVITES_PER_BATCH } from "@/domain/participant-invites";
import { issueParticipantInvites } from "@/server/participants";
import { requireResearcher } from "@/server/researcher-auth";

type InviteResult = { paths: string[] } | { error: string };

export async function generateInvites(studyId: string, form: FormData): Promise<InviteResult> {
  const researcher = await requireResearcher();
  const quantity = form.get("quantidade");
  const count = typeof quantity === "string" && /^\d+$/.test(quantity) ? Number(quantity) : NaN;
  if (!isValidInviteCount(count)) {
    return { error: `Informe uma quantidade de 1 a ${MAX_INVITES_PER_BATCH}.` };
  }
  try {
    const tokens = await issueParticipantInvites(researcher.id, studyId, count);
    return tokens
      ? { paths: tokens.map((token) => `/sessao/${encodeURIComponent(token)}`) }
      : { error: "Confira se o estudo ainda está aberto para gerar convites." };
  } catch {
    return { error: "Não foi possível gerar os convites. Tente novamente." };
  }
}
