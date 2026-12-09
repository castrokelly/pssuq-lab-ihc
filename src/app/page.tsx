import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { institution, team } from "../project.ts";
import ItemMap from "./item-map";
import ScoreExample from "./score-example";
import styles from "./page.module.css";

const editorial = localFont({
  src: [
    { path: "./fonts/instrument-serif.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--guide-serif",
  fallback: ["Georgia", "serif"],
});

export const metadata: Metadata = {
  title: "Guia do PSSUQ · PSSUQ Lab",
  description: "Entenda quando aplicar o PSSUQ v3, como calcular e interpretar seus quatro escores e como preparar um estudo na plataforma acadêmica PSSUQ Lab.",
};

const repository = "https://github.com/castrokelly/pssuq-lab-ihc";
const chapters = [
  { id: "instrumento", label: "O instrumento" },
  { id: "pontuacao", label: "Leitura dos escores" },
  { id: "plataforma", label: "Uso da plataforma" },
  { id: "referencias", label: "Fontes e equipe" },
];

export default function Home() {
  return (
    <div id="inicio" className={`${styles.home} ${editorial.variable}`}>
      <a href="#conteudo" className={styles.skip}>Pular para o conteúdo</a>
      <header className={styles.masthead}>
        <div className={styles.bar}>
          <a href="#inicio" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true"><i /><i /><i /></span>
            PSSUQ Lab
          </a>
          <span className={styles.affiliation}>Fundamentos da IHC</span>
          <nav aria-label="Navegação principal" className={styles.topNav}>
            <a href="#referencias" className={styles.about}>Sobre o projeto</a>
            <Link href="/estudos" className={styles.button}>Acessar meus estudos <span aria-hidden="true">→</span></Link>
          </nav>
        </div>
      </header>

      <main id="conteudo" className={styles.main}>
        <div className={styles.hero}>
          <div>
            <p className={styles.kicker}>Questionário de usabilidade · v3</p>
            <h1>Guia do <em>PSSUQ</em></h1>
            <p className={styles.intro}>Como as pessoas avaliam um sistema depois de usá-lo? Entenda o que o questionário mede, como ler os resultados e como preparar seu estudo no PSSUQ Lab.</p>
            <div className={styles.heroLinks}>
              <a className={styles.button} href="#instrumento">Conhecer o instrumento <span aria-hidden="true">↓</span></a>
              <a className={styles.textLink} href="#plataforma">Usar a plataforma <span aria-hidden="true">→</span></a>
            </div>
          </div>
          <ItemMap />
        </div>

        <div className={styles.guide}>
          <nav className={styles.contents} aria-label="Nesta página">
            <p>Nesta página</p>
            <ul>
              {chapters.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
            </ul>
          </nav>

          <div className={styles.chapters}>
            <section id="instrumento" aria-labelledby="titulo-instrumento" className={styles.chapter}>
              <h2 id="titulo-instrumento">O que o PSSUQ mede?</h2>
              <p>O <strong lang="en">Post-Study System Usability Questionnaire</strong> mede a usabilidade percebida. Ao final de uma sessão de tarefas, cada participante avalia a experiência com o sistema como um todo.</p>
              <h3>Quando aplicar</h3>
              <p>Em um teste de biblioteca digital, por exemplo, peça à pessoa que encontre um livro e tente reservá-lo. Depois da última tarefa, mesmo que a reserva tenha falhado, apresente as 16 afirmações na ordem do questionário. Registre à parte se a pessoa conseguiu concluir a reserva.</p>
              <figure className={styles.scale}>
                <figcaption>Como a pessoa responde</figcaption>
                <p>Para cada afirmação, ela marca seu grau de concordância.</p>
                <div className={styles.ruler} aria-hidden="true">
                  {[1, 2, 3, 4, 5, 6, 7].map(value => <span key={value}>{value}</span>)}
                </div>
                <div className={styles.endpoints}>
                  <span><b className={styles.srOnly}>1 — </b>Concordo totalmente</span>
                  <span><b className={styles.srOnly}>7 — </b>Discordo totalmente</span>
                </div>
                <p className={styles.scaleFoot}>A opção <strong>NA</strong> indica que a afirmação não se aplica à experiência da pessoa.</p>
              </figure>
            </section>

            <section id="pontuacao" aria-labelledby="titulo-pontuacao" className={styles.chapter}>
              <h2 id="titulo-pontuacao">Como interpretar os escores</h2>
              <p><strong>Quanto menor a média, mais favorável a percepção.</strong> O escore geral reúne os itens 1 a 16. As três subescalas permitem examinar aspectos específicos da experiência.</p>
              <dl className={styles.dimensions}>
                <div><dt>Utilidade do sistema</dt><dd>Como a pessoa percebeu a facilidade de uso e o apoio do sistema para concluir as tarefas.</dd></div>
                <div><dt>Qualidade da informação</dt><dd>Se mensagens, ajuda e instruções foram claras e úteis para seguir adiante.</dd></div>
                <div><dt>Qualidade da interface</dt><dd>Como a pessoa avaliou a interface e os recursos oferecidos.</dd></div>
              </dl>
              <p>O item 16 trata da satisfação geral e entra apenas na média geral. Em cada escore, some as respostas numéricas e divida pela quantidade delas. Itens em branco e marcados como NA ficam fora da conta.</p>
              <ScoreExample />
              <p>Leia o resultado junto das tarefas e das observações da sessão. A escala vai de 1 a 7, e o ponto médio 4 não define aprovação do sistema.</p>
            </section>

            <section id="plataforma" aria-labelledby="titulo-plataforma" className={styles.chapter}>
              <h2 id="titulo-plataforma">Como usar a plataforma</h2>
              <p>Quem pesquisa prepara o estudo e distribui os convites. Quem participa abre seu link, tenta realizar as tarefas e responde ao questionário. O pesquisador escolhe o original em inglês ou a pré-tradução experimental em português brasileiro para um piloto de compreensão.</p>
              <ol className={styles.steps}>
                <li><h3>Entre na área do pesquisador</h3><p>Selecione <Link href="/estudos">Acessar meus estudos</Link>. Na tela de entrada, informe sua chave para abrir a lista dos estudos que você administra.</p></li>
                <li><h3>Prepare o roteiro</h3><p>Em <strong>Novo estudo</strong>, informe título, objetivo, nome e versão do sistema. Se ele estiver na web, inclua o link para que o participante possa consultá-lo durante a avaliação. Escreva uma tarefa por linha e inclua as orientações de participação.</p></li>
                <li><h3>Salve e revise o rascunho</h3><p>Selecione <strong>Salvar rascunho</strong>. Em <strong>Meus estudos</strong>, abra o título e selecione <strong>Editar rascunho</strong> para ajustar os dados ou a ordem das tarefas.</p></li>
                <li><h3>Abra o estudo e convide</h3><p>Na ficha, escolha o instrumento e confirme a abertura. Informe quantas pessoas quer convidar e selecione <strong>Gerar convites</strong>. Cada pessoa recebe seu próprio link. Você pode compartilhar ou copiar cada convite.</p></li>
                <li><h3>Das tarefas ao questionário</h3><p>A pessoa marca cada tarefa depois de tentá-la, mesmo que não consiga concluí-la. Ao marcar todas, seleciona <strong>Responder ao PSSUQ</strong>. Para cada um dos 16 itens, pode escolher de 1 a 7, marcar “Não se aplica” ou deixar em branco. Ao final, revisa e confirma o envio.</p></li>
              </ol>
              <div className={styles.status}>
                <strong>Resultados do estudo</strong>
                <p>Na ficha, selecione <strong>Ver resultados</strong> para consultar os escores, a distribuição por item e os comentários. Use <strong>Baixar CSV</strong> ou <strong>Baixar JSON</strong> para analisar as respostas. Ao fim da pesquisa, encerre a coleta e arquive o estudo pela ficha.</p>
              </div>
            </section>

            <section id="referencias" aria-labelledby="titulo-referencias" className={styles.chapter}>
              <h2 id="titulo-referencias">Fontes e equipe</h2>
              <p>James R. Lewis desenvolveu o PSSUQ em pesquisas na IBM. O PSSUQ Lab é um projeto acadêmico independente da disciplina de Fundamentos da Interação Humano-Computador, no PPGIa da Pontifícia Universidade Católica do Paraná.</p>
              <ul className={styles.resources}>
                <li><a href="https://measuringu.com/pssuq/">Guia do PSSUQ, por Jeff Sauro <span aria-hidden="true">↗</span></a></li>
                <li><a href={`${repository}/blob/main/docs/PROTOCOLO_PSSUQ.md`}>Protocolo metodológico do projeto <span aria-hidden="true">↗</span></a></li>
                <li><a href={repository}>README e código no GitHub <span aria-hidden="true">↗</span></a></li>
              </ul>
              <h3>Contato da equipe</h3>
              <ul className={styles.team}>
                {team.map(({ name, email }) => (
                  <li key={email}><strong>{name}</strong><a href={`mailto:${email}`}>{email}</a></li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
      <footer className={styles.footer}>
        <div><strong>PSSUQ Lab</strong> · {institution.course}</div>
        <div>Material autoral sob <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</div>
        <a className={styles.back} href="#inicio">Voltar ao início <span aria-hidden="true">↑</span></a>
      </footer>
    </div>
  );
}
