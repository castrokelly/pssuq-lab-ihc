import { getPool } from "../src/server/db.ts";
import { newResearcherToken, researcherSubject } from "../src/server/researcher-keys.ts";

const name = process.argv.slice(2).join(" ").trim();
if (!name || name.length > 120) {
  throw new Error('Informe o nome do pesquisador (até 120 caracteres). Exemplo: npm run pesquisador:criar -- "Pesquisador de teste"');
}

const pool = getPool();
try {
  const accessKey = newResearcherToken();
  const { rows } = await pool.query("INSERT INTO researcher (auth_subject, display_name) VALUES ($1, $2) RETURNING id", [researcherSubject(accessKey), name]);
  console.log(`UUID do pesquisador: ${rows[0].id}`);
  console.log(`Conta criada para ${name}. Guarde a chave individual para entrar em /entrar.\n${accessKey}`);
} finally {
  await pool.end();
}
