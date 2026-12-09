// Execute como administrador, na pasta da aplicação. A operação inteira é atômica.
import { createHash, randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { getPool } from "../src/server/db.ts";
import { SCORING_VERSION, scorePSSUQ } from "../src/domain/pssuq.ts";
import { isReviewedCatalog } from "../src/domain/instrument-catalog.ts";

const title = "Área do Aluno da Universidade Fictícia X";
const notice = "Demonstração acadêmica com 30 sessões inteiramente sintéticas. Nenhuma resposta foi coletada de pessoas.";
const digest = value => createHash("sha256").update(value).digest();
const ui = createInterface({ input: process.stdin, output: process.stdout });
const pool = getPool();
const db = await pool.connect();
try {
  const owners = (await db.query("SELECT id, display_name FROM researcher ORDER BY display_name")).rows;
  console.table(owners);
  const owner = process.argv[2] ?? (await ui.question("UUID do pesquisador que apresentará o estudo: ")).trim();
  if (!owners.some(account => account.id === owner)) throw Error("Conta ausente.");
  const demo = digest("pssuq-demo-aluno-v1:" + owner).toString("hex").slice(0,32).replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5");
  const studies = (await db.query("SELECT id, title, status FROM study WHERE owner_id=$1 AND id<>$2 ORDER BY title", [owner,demo])).rows;
  console.table(studies);
  const list = process.argv[3] ?? await ui.question("UUIDs dos estudos DE TESTE a apagar (separados por espaço; Enter preserva todos): ");
  const remove = [...new Set(list.trim().split(/[\s,]+/).filter(Boolean))];
  if (remove.some(id => !studies.some(study => study.id === id))) throw Error("A lista inclui estudo fora da seleção.");
  if (remove.length) {
    console.table(studies.filter(study => remove.includes(study.id)));
    if ((await ui.question("Digite APAGAR para excluir estes estudos e suas respostas: ")).trim() !== "APAGAR") throw Error("Operação cancelada.");
  }
  await db.query("BEGIN");
  await db.query("SELECT id FROM researcher WHERE id=$1 FOR UPDATE", [owner]);
  const existing = (await db.query("SELECT owner_id,title,participation_notice FROM study WHERE id=$1 FOR UPDATE",[demo])).rows[0];
  if (existing && (existing.owner_id !== owner || existing.title !== title || existing.participation_notice !== notice)) throw Error("Identificador da demonstração ocupado.");
  if (!existing) {
    const catalog = (await db.query(`SELECT id,instrument_version AS "instrumentVersion",language,item_count AS "itemCount",source_citation AS "sourceCitation",protocol_reviewed_at AS "reviewedAt",content::text AS "contentText",content_sha256 AS "contentSha256" FROM instrument_snapshot WHERE language='en' AND content->'review'->>'scope'='English item wording, Table 4' FOR SHARE`)).rows.find(isReviewedCatalog);
    if (!catalog) throw Error("Catálogo inglês revisado indisponível.");
    const tasks = ["Localizar a sala e o horário da próxima aula.", "Consultar a nota e o feedback de uma avaliação.", "Solicitar uma declaração de matrícula e conferir o andamento do pedido."];
    await db.query(`INSERT INTO study(id,owner_id,snapshot_id,title,objective,system_name,system_version,tasks,participation_notice,status,opened_at)
      VALUES($1,$2,$3,$4,$5,$4,'Protótipo 1.0',$6,$7,'OPEN',now())`,[demo,owner,catalog.id,title,"Avaliar a facilidade de consultar a vida acadêmica e acompanhar solicitações no portal fictício.",JSON.stringify(tasks),notice]);
    for (let person=1; person<=30; person++) {
      const answers = Array.from({length:16}, (_,index) => {
        if (index === 7 && person % 5 === 0) return "NA";
        if (index === 11 && person % 7 === 0) return null;
        const variation = digest(`aluno-v1/${person}/${index}`)[0] % 3;
        const baseline = index >= 6 && index < 12 ? 3 : 1;
        return Math.min(7,baseline + variation + (person % 4 === 0 ? 2 : 0));
      });
      scorePSSUQ(answers);
      const {rows:[session]} = await db.query(`INSERT INTO evaluation_session(study_id,token_hash,status,tasks_finished_at,submitted_at,scoring_version)
        VALUES($1,$2,'SUBMITTED',now(),now(),$3) RETURNING id`, [demo,randomBytes(32).toString("hex"),SCORING_VERSION]);
      const comments = answers.map((_,i) => i === 9 && person % 6 === 0 ? "Exemplo sintético: precisei procurar o acompanhamento da declaração em mais de um menu." : null);
      await db.query(`INSERT INTO item_response(session_id,item_number,response_state,value,comment)
        SELECT $1,n,state,v,c FROM unnest($2::text[],$3::smallint[],$4::text[]) WITH ORDINALITY r(state,v,c,n)`,
        [session.id,answers.map(a=>a===null?"MISSING":a==="NA"?"NA":"ANSWERED"),answers.map(a=>typeof a==="number"?a:null),comments]);
    }
    await db.query("UPDATE study SET status='CLOSED',closed_at=now() WHERE id=$1",[demo]);
  }
  const {rows:[check]} = await db.query(`SELECT count(*)::int AS sessions,count(DISTINCT answers)::int AS profiles,min(length)::int AS shortest FROM
    (SELECT e.id,array_agg(coalesce(r.value::text,r.response_state) ORDER BY r.item_number) AS answers,count(r.item_number) AS length
     FROM evaluation_session e LEFT JOIN item_response r ON r.session_id=e.id WHERE e.study_id=$1 AND e.status='SUBMITTED' GROUP BY e.id) p`,[demo]);
  if (check.sessions!==30 || check.profiles!==30 || check.shortest!==16) throw Error("Falha na conferência das 30 respostas distintas.");
  const locked = await db.query("SELECT id FROM study WHERE owner_id=$1 AND id=ANY($2::uuid[]) FOR UPDATE",[owner,remove]);
  if (locked.rowCount !== remove.length) throw Error("Lista de estudos mudou.");
  await db.query("DELETE FROM item_response r USING evaluation_session e WHERE e.id=r.session_id AND e.study_id=ANY($1::uuid[])",[remove]);
  await db.query("DELETE FROM evaluation_session WHERE study_id=ANY($1::uuid[])",[remove]);
  await db.query("DELETE FROM study WHERE owner_id=$1 AND id=ANY($2::uuid[])",[owner,remove]);
  await db.query("COMMIT");
  console.log(`30 respostas sintéticas distintas; ${remove.length} estudos removidos. Relatório: /estudos/${demo}/resultados`);
} catch(error) {
  await db.query("ROLLBACK");
  throw error;
} finally { ui.close(); db.release(); await pool.end(); }
