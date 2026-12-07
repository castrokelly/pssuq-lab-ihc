**PONTIFÍCIA UNIVERSIDADE CATÓLICA DO PARANÁ**<br>
PPGIa — Programa de Pós-Graduação em Informática<br>
Mestrado · 2026/02

# Backlog com critérios de aceite

**Equipe:** [integrantes e contatos institucionais](../README.md#equipe).

Em 06/12/2026, o backlog passou a considerar Kelly e Gotardo como responsáveis pela entrega. As atribuições abaixo são propostas. A criação das issues no GitHub segue pendente. Os marcos até a apresentação estão no [cronograma da retomada](PLANEJAMENTO.md#retomada-em-0612).

| ID | Prioridade | Responsável | Entrega e aceite | Dependência |
|---|---|---|---|---|
| 01 | P0 | Kelly + Gotardo | [Redação inglesa conferida em 06/12/2026](CONFERENCIA_PSSUQ_V3.md). Catálogo da tabela 4 registrado com os 16 itens e a nota de Q13. | Nenhuma |
| 02 | P0 | Kelly + Gotardo | Concluído para a base `ffba550`. Remoto publicado, lockfile versionado e [CI aprovada](https://github.com/castrokelly/pssuq-lab-ihc/actions/runs/43156175376). | Acesso ao GitHub |
| 03 | P0 | Kelly | Wireframes de gestão, sessão, formulário e painel; revisão por teclado | 01 |
| 04 | P0 | Gotardo | Login e isolamento por proprietário implementados para criação e consulta de rascunhos. Estender autorização às próximas operações. | 02 |
| 05 | P0 | Gotardo | Aplicar migração PostgreSQL; teste real de constraints/rollback | 02 |
| 06 | P0 | Kelly + Gotardo | Criação e consulta verificadas em produção. Edição, abertura com catálogo revisado e congelamento do protocolo testados localmente. Faltam o encerramento e o arquivamento pela interface. | 04 e 05 para o rascunho, também 01 para abrir com o instrumento real |
| 07 | P0 | Gotardo | Convite individual, término de tarefas e confirmação de um único envio testados localmente. | 06 |
| 08 | P0 | Kelly | Formulário inglês com os 16 itens, escala 1–7, NA e branco exercitado no Chrome. [Registro](VALIDACAO.md) | 01,03,07 |
| 09 | P0 | Gotardo | Transação dos 16 estados, concorrência e recuperação de falha testadas no PostgreSQL. | 05,07,08 |
| 10 | P0 | Kelly + Gotardo | Motor de cálculo e revisão manual independente; testes verdes | 01 |
| 11 | P0 | Kelly | Painel com 4 escores, n por fator, DP, cobertura e gráficos/tabela | 09,10 |
| 12 | P0 | Gotardo + Kelly | CSV/JSON reprodutíveis; recálculo coincide com painel | 09,10 |
| 13 | P0 | Kelly + Gotardo | Testes de fluxo/segurança/concorrência e piloto de uso; correções | 06–12 |
| 14 | P0 | Kelly | Roteiro final, fontes, licença, README e evidências atualizados | 13 |
| 15 | P0 | Kelly + Gotardo | Release v1.0.0, ensaio e demonstração local de contingência | 14 |
| 16 | P2 | Kelly + Gotardo | Comparação entre rodadas com delineamento e análise próprios | MVP pronto |
| 17 | P0 | Kelly + Gotardo | Preparar publicação DigitalOcean/pssuq.org; verificar domínio, build, banco, HTTPS e registro do commit publicado | 01–15; decisão em PUBLICACAO_DIGITALOCEAN.md |
| 18 | P0 | Kelly + Gotardo | Conferir atribuição, condições do texto, identidade independente e uso do nome/domínio para o lançamento público | Pesquisa em ANALISE_LICENCIAMENTO_E_PLATAFORMAS.md |

## Definição de pronto de uma issue

- Critério de aceite demonstrado e evidência anexada.
- Revisão por outro membro.
- Sem dados pessoais nem segredos no commit.
- Motor/validação/fluxos relevantes testados.
- Documentação atualizada quando o comportamento mudar.
- Estados vazios/erros e acessibilidade considerados.

## Organização do GitHub

Labels sugeridas: metodologia, frontend, backend, analise, documentacao, teste, P0, P2. Milestones: M1 protocolo/ambiente (15/11); M2 gestão (22/11); M3 coleta (29/11); M4 análise (06/12); M5 entrega (11/12).

Branches curtas: feat/estudos, feat/coleta, feat/painel. Pull requests pequenos com problema, mudança, teste e evidência. Sem merge automático de alterações metodológicas não revisadas.
