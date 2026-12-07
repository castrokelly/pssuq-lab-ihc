"use server";

import { issueParticipantInvite } from "@/server/participants";
import { requireResearcher } from "@/server/researcher-auth";

export type InviteResult = { path?: string; error?: string };

export async function generateInvite(studyId: string): Promise<InviteResult> {
  const researcher = await requireResearcher();
  try {
    const token = await issueParticipantInvite(researcher.id, studyId);
    return token
      ? { path: `/sessao/${encodeURIComponent(token)}` }
      : { error: "Convite indisponível. Confira se o estudo está aberto." };
  } catch {
    return { error: "Não foi possível gerar o convite. Tente novamente." };
  }
}
