import Link from "next/link";
import { redirect } from "next/navigation";
import { startResearcherSession } from "../../server/researcher-auth.ts";

export const metadata = { title: "Entrar · PSSUQ Lab" };

async function signIn(form: FormData) {
  "use server";
  const key = form.get("chave");
  let valid = false;
  try {
    valid = typeof key === "string" && await startResearcherSession(key.trim());
  } catch (error) {
    console.error("Falha ao iniciar sessão do pesquisador.", error instanceof Error ? error.name : "Erro");
    redirect("/entrar?erro=servico");
  }
  redirect(valid ? "/estudos" : "/entrar?erro=chave");
}

export default async function SignIn({ searchParams }: { searchParams: Promise<{ erro?: string; aviso?: string }> }) {
  const { erro, aviso } = await searchParams;
  return (
    <main className="study-page">
      <header className="study-navigation"><nav><Link href="/">Início</Link></nav></header>
      <h1>Entrar</h1>
      {aviso === "revogacao" && <p className="study-error" role="alert">
        Você saiu deste navegador. O servidor não confirmou o encerramento da sessão. Ela pode continuar válida até expirar.
      </p>}
      <p>Use sua chave individual para acessar os estudos que você administra.</p>
      <form action={signIn} className="study-form">
        <div>
          <label htmlFor="chave">Chave de acesso</label>
          <input type="password" name="chave" id="chave" required autoComplete="current-password"
            maxLength={120} aria-invalid={erro === "chave" || undefined}
            aria-describedby={erro ? "erro-acesso" : undefined} />
        </div>
        {erro && <p id="erro-acesso" className="study-error" role="alert">
          {erro === "servico" ? "O acesso está temporariamente indisponível. Tente novamente." : "Chave inválida. Confira a chave e tente novamente."}
        </p>}
        <button className="study-button" type="submit">Entrar</button>
      </form>
    </main>
  );
}
