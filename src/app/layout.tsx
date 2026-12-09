import type { Metadata } from "next";
import type { ReactNode } from "react";
import { institution, team } from "../project.ts";
import "./globals.css";

export const metadata: Metadata = {
  title: "PSSUQ Lab · IHC",
  description: `Base acadêmica para estudos de usabilidade com PSSUQ v3. ${institution.name}. ${institution.program}. ${institution.course}.`,
  authors: team.map(({ name, email }) => ({ name, url: `mailto:${email}` })),
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR"><body>{children}
    <footer className="site-footer">
      <div><strong>PSSUQ Lab</strong> · Fundamentos da Interação Humano Computador · PPGIa PUCPR · Turma MESTRADO 2026/02</div>
      <div>Material autoral sob <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</div>
      <div>Prof. Dr. Leo Natan Paschoal</div>
      <a href="https://pssuq.org/#inicio"><strong>Voltar ao início</strong></a>
    </footer>
  </body></html>;
}
