import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { findSessionResearcher, issueResearcherSession, revokeResearcherSession, sessionSeconds } from "./researcher-sessions.ts";

const cookieName = "pssuq_researcher_session";

export async function requireResearcher() {
  const token = (await cookies()).get(cookieName)?.value;
  const researcher = await findSessionResearcher(token);
  if (!researcher) redirect("/entrar");
  return researcher;
}

export async function startResearcherSession(accessKey: string): Promise<boolean> {
  const token = await issueResearcherSession(accessKey);
  if (!token) return false;
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionSeconds,
  });
  return true;
}

export async function endResearcherSession(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  jar.delete(cookieName);
  try {
    await revokeResearcherSession(token);
    return true;
  } catch (error) {
    console.error("Falha ao revogar sessão do pesquisador.", error instanceof Error ? error.name : "Erro");
    return false;
  }
}
