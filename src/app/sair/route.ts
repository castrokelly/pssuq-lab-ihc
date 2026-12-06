import { endResearcherSession } from "../../server/researcher-auth.ts";

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return new Response(null, { status: 403 });
  }
  const revoked = await endResearcherSession();
  const location = revoked ? "/entrar" : "/entrar?aviso=revogacao";
  return new Response(null, { status: 303, headers: { Location: location } });
}
