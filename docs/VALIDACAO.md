**PONTIFÍCIA UNIVERSIDADE CATÓLICA DO PARANÁ**<br>
PPGIa — Programa de Pós-Graduação em Informática<br>
Mestrado · 2026/02

# Registro de validação e pendências

**Equipe:** [integrantes e contatos institucionais](../README.md#equipe).

## Aceite de exportação e finalização · 09/12/2026

[verificável] A versão de entrega passou nos 20 testes de domínio, 21 de PostgreSQL, verificação de tipos e build. Uma cópia física do banco sintético PostgreSQL 17, feita com o serviço local parado, foi restaurada em outro diretório e iniciada em porta separada. O ensaio foi executado sobre a cópia. A restauração de um backup do Droplet ainda precisa de evidência operacional.

[verificável] Em Chrome, a ficha abriu o relatório pelo teclado. Com duas submissões de coberturas diferentes, o escore geral foi 4,563. A distribuição de Q1 registrou uma resposta 1 e uma resposta 7. Os quatro escores recalculados pelas colunas de itens do CSV coincidiram com os agregados do JSON. A confirmação de encerramento pelo teclado bloqueou uma tentativa de envio. A confirmação de arquivamento retirou o estudo da lista principal. A consulta em Arquivados e a exportação preservaram os dois envios. Uma conta de outro proprietário recebeu HTTP 404 na exportação.

**Roteiro para a apresentação.** Em um estudo fictício, abrir o relatório, explicar um item com respostas divergentes, baixar os dois formatos e conferir uma média. Encerrar a coleta, tentar usar o convite pendente e mostrar o relatório em Arquivados. Usar a instalação local com dados sintéticos para o ensaio sem rede.

**Piloto de compreensão.** Aplicar a versão experimental com pessoas do público-alvo. Após a resposta, pedir que expliquem com suas palavras as afirmações que causaram dúvida e a diferença entre NA e branco. Registrar item, dificuldade observada e decisão de revisão sem identificar a pessoa. A execução e o registro do feedback do professor sobre a dupla dependem da equipe.

## Relatório do pesquisador · 09/12/2026

[verificável] A ficha de estudos abertos, encerrados e arquivados oferece **Ver resultados**. A tela usa o motor PSSUQ para calcular os quatro escores e apresenta cobertura, contagens por item e comentários das sessões enviadas. Em uma base sintética, duas pessoas com escores gerais de 2,125 e 7 produziram 4,563 tanto no relatório SQL quanto no arredondamento da média do painel. A consulta usando outro proprietário não retornou respostas.

[verificável] A média geral dos itens 1–16 é o resultado final do instrumento. A tabela dos autores fornece referências históricas. O protocolo do projeto não adota corte de aprovação. A área administrativa e o painel identificam o piloto brasileiro e explicam a interpretação de uma única resposta. [Regras de cálculo e interpretação](PROTOCOLO_PSSUQ.md#interpretação)

## Auditoria da entrega · 08/12/2026

[verificável] A home de produção respondeu HTTP 200 e exibiu “Gerar convites”, “Responder ao PSSUQ” e a indicação do piloto em português. Os ensaios locais documentados abaixo percorreram os dois idiomas até o recibo com dados sintéticos. A CI da versão `droplet-20261208.1` passou. [Home pública](https://pssuq.org/) · [Execução da CI](https://github.com/castrokelly/pssuq-lab-ihc/actions/runs/48174245845)

| Requisito | Situação verificada e critério que falta cumprir |
|---|---|
| D02 · Gestão | O pesquisador cria, edita e abre estudos. Faltam acompanhamento das submissões, encerramento e arquivamento pela ficha. |
| D05 · Análise e visualização | O motor calcula os quatro escores. Falta mostrar na área do proprietário os resultados do estudo, com número de participantes por escala, dispersão, cobertura e distribuição por item. |
| D06 · Exportação | Faltam os arquivos CSV e JSON da coleta e a conferência de que as respostas exportadas reproduzem os resultados apresentados. |

[verificável] Enquanto o painel está pendente, a administração pode informar o UUID da ficha a uma consulta de leitura do PostgreSQL. O relatório conta convites e envios daquele estudo. Os escores e os comentários consideram apenas sessões enviadas (`SUBMITTED`), com NA e branco contabilizados separadamente. [Consulta administrativa](../scripts/resultados-estudo.sql) · [Requisitos da disciplina](PLANEJAMENTO.md#2-o-que-o-professor-efetivamente-exige)

[verificável] Em PostgreSQL 17 e psql 15, o relatório foi conferido com duas submissões fictícias e duas sessões sem envio. Os escores gerais individuais de 2,125 e 7 resultaram em média de 4,563 na exibição, com 17 respostas numéricas, um NA e 14 brancos. O teste também cobriu estudo vazio, UUID inexistente e exclusão de dados de outro estudo.

[verificável] Falta registrar um piloto de compreensão da pré-tradução com o público-alvo. Para a entrega de 11/12, o plano reserva 09/12 para análise e exportação e 10/12 para ensaiar a demonstração e conferir a navegação por teclado. A orientação do professor sobre a entrega em dupla também segue sem registro. [Pré-tradução do piloto](PRE_TRADUCAO_PSSUQ_V3_PT_BR.md) · [Cronograma da entrega](PLANEJAMENTO.md#retomada-em-0612)

## Convites, checklist e referência ao sistema · 08/12/2026

[verificável] Kelly confirmou o teste da versão anterior de coleta e compartilhou uma captura da sessão em produção. A home pública também exibiu a orientação para abrir o estudo e convidar. [Versão validada em produção](https://github.com/castrokelly/pssuq-lab-ihc/releases/tag/droplet-20261207.2)

[verificável] Na nova versão, em Chrome local a 390 px, o pesquisador gerou três convites e depois mais um, mantendo os quatro na ficha. O navegador abriu o link individual em outra aba e copiou o endereço. O teste verificou qual convite era entregue à API de compartilhamento usando uma simulação dessa API e validou a alternativa por e-mail sem enviar mensagens.

[verificável] Um participante de teste marcou uma tarefa, recarregou a aba e recuperou a marcação. Ao marcar a última tentativa, pôde avançar para o PSSUQ. O cabeçalho com o sistema e o domínio permaneceu visível durante a rolagem dos 16 itens. A prévia solicitou a página HTTPS de teste somente após o clique. O navegador encerrou a sessão com um recibo e o PostgreSQL registrou uma submissão. A migração 007 preservou os estudos anteriores sem URL.

[verificável] No build final, dois estudos fictícios percorreram separadamente a coleta em inglês e a seleção explícita do piloto em português. No piloto, a página informou o idioma e o caráter experimental antes das tarefas. Os 16 enunciados, os extremos da escala, a opção “Não se aplica” e a nota do item 13 coincidiram com o catálogo brasileiro. O envio gravou 16 posições. Passaram 20 testes de domínio, 21 de integração com PostgreSQL, a verificação de tipos e o build. Este ensaio verificou o funcionamento do software. A compreensão da tradução por participantes do público-alvo ainda precisa ser testada.

## Coleta por convite e catálogo inglês · 07/12/2026

[verificável] Kelly informou que ela e Gotardo conferiram na noite de 06/12 os 16 itens em inglês da tabela 4 de Lewis e Sauro (2021), sem alterações. A migração 006 foi aplicada e reaplicada em PostgreSQL 17 local. Os 17 testes de domínio e 17 testes de integração passaram, assim como a verificação de tipos e o build de produção. Os testes cobrem a correspondência dos textos e da nota de Q13, a disputa entre dois envios e o rollback após falha de gravação. [Registro dos itens](CONFERENCIA_PSSUQ_V3.md) · [Testes da sessão](../tests/participant.postgres.test.ts)

[verificável] Em Chrome com o build de produção local, um pesquisador de teste abriu um estudo com o catálogo inglês e gerou um convite. Em outro contexto de navegação, o participante viu primeiro as tarefas e depois as 16 afirmações em ordem, sem alternativas marcadas. A revisão preservou as escolhas e o comentário ao voltar para editar. Após confirmar e recarregar, a tela exibiu o recibo. O banco continha uma submissão com uma resposta 6, um NA, 14 brancos, o comentário e a versão de cálculo. A página coube em 390 px. Os dados desse ensaio eram fictícios.

## Edição de rascunho em produção · 07/12/2026

[verificável] Em `pssuq.org`, a home atualizada respondeu com HTTP 200. Sem sessão, a rota de edição do rascunho redirecionou para `/entrar` com HTTP 307. [Versão publicada](https://github.com/castrokelly/pssuq-lab-ihc/releases/tag/droplet-20261207.1) · [Testes da versão](https://github.com/castrokelly/pssuq-lab-ihc/actions/runs/47799145302)

[verificável] A responsável confirmou a execução do teste manual na conta de produção. O roteiro consistia em alterar uma tarefa do estudo “Validação técnica · Biblioteca fictícia”, salvar e recarregar a ficha.

## Verificação preliminar em produção · 06/12/2026

[verificável] A versão `droplet-20261206.2` entregou o guia em HTTPS (HTTP 200). Os dois exemplos de pontuação e o link da área do pesquisador funcionaram no Chrome em 320, 390, 768 e 1440 px. [Home publicada](https://pssuq.org/) · [Release do guia](https://github.com/castrokelly/pssuq-lab-ihc/releases/tag/droplet-20261206.2)

| Ação na versão pública | Resultado observado |
|---|---|
| Abrir `/estudos` e `/estudos/novo` sem sessão | As duas rotas levaram a `/entrar`. |
| Enviar uma chave fictícia inválida | A tela de entrada exibiu a mensagem de chave inválida. |
| Enviar uma chave sintética de formato válido e sem cadastro | A aplicação voltou a `/entrar?erro=chave` e exibiu a mensagem de chave inválida. |
| Acessar a área autenticada | Após a equipe provisionar uma conta de teste e entrar pelo Chrome, “Meus estudos” mostrou a identidade da conta e uma lista vazia. |
| Criar “Validação técnica · Biblioteca fictícia” | O servidor salvou um único rascunho. A ficha exibiu a versão do sistema, o estado “Rascunho · Coleta fechada” e duas tarefas na ordem cadastrada. |
| Recarregar a ficha e voltar por “Meus estudos” | O mesmo estudo apareceu na lista e reabriu com as duas tarefas. A sessão de teste continuou conectada. |
| Consultar a URL da mesma ficha em conexão sem sessão | HTTP 307 para `/entrar`. O isolamento entre dois pesquisadores autenticados foi exercitado em ambiente local. |

## Edição de rascunhos · ambiente local

[verificável] No Chrome com o build de produção e PostgreSQL 17 locais, uma conta sintética criou um rascunho, conferiu os seis campos previamente preenchidos e alterou o roteiro. A listagem e a ficha recarregada exibiram os novos valores. Um erro de validação preservou as tarefas digitadas. Ao salvar em duas abas, a segunda preservou o texto local e ofereceu a versão atual para conciliação. A tentativa de edição sem sessão levou à entrada. Uma segunda conta recebeu “Rascunho indisponível”.

[verificável] A migração 004 atribuiu revisão 1 a um rascunho criado com o esquema anterior. Testes em PostgreSQL verificaram que duas edições da mesma revisão têm apenas uma vencedora e que alterações exigem proprietário e estado de rascunho.

## Abertura com catálogo sintético · ambiente local

[verificável] Com PostgreSQL 17 e o build de produção local, o Chrome não ofereceu um catálogo sem revisão ou com hash divergente. Com um catálogo sintético íntegro, a ficha mostrou versão, idioma, fonte e data de revisão e exigiu seleção explícita. A tentativa iniciada com o roteiro desatualizado foi rejeitada. Após a recarga e a confirmação, o proprietário recuperou o estudo aberto com o mesmo instrumento e o roteiro somente para leitura.

[verificável] A migração 005 protegeu o protocolo após abertura. Os testes cobriram disputas entre abertura e edição, consultas por outro proprietário e leitura de estudos legados. Foram aprovados 17 testes de domínio, 10 testes de integração com PostgreSQL, a verificação de tipos e o build. O único rascunho criado durante a verificação no domínio público contém dados fictícios. A abertura de estudo e a edição desta revisão foram testadas localmente.

## Retomada de 06/12/2026

- `npm run check` passou com 11 testes de domínio, verificação de tipos e build de produção (Next.js 16.4.6, Node.js 24.16.0).
- Em PostgreSQL 17.12 local e temporário, as três migrações foram aplicadas e reaplicadas. Também foi conferida a atualização de uma base com a migração 001 e um estudo encerrado já existente.
- Os dois testes de integração de `npm run test:db` passaram. Cobrem persistência e leitura dos rascunhos pelo proprietário, restrição de snapshot fora de rascunho, chaves inválidas e expiração e revogação de sessões de pesquisador.
- Em Chrome com o build de produção, duas contas sintéticas percorreram o login e os estudos. A primeira salvou um rascunho com duas tarefas e o recuperou após recarregar e voltar pela lista. Para a segunda conta, o rascunho ficou ausente da lista e a URL direta exibiu “Rascunho indisponível”. Sair encerrou o acesso ao detalhe.
- A página inicial exibiu Kelly e Gotardo como equipe da entrega. O formulário de criação foi inspecionado em uma janela de 360 px e coube na largura disponível.

## Base de 12/11/2026

- Requisitos e datas lidos no material da disciplina; páginas 10–11 também renderizadas e conferidas visualmente.
- Regras PSSUQ v3 cruzadas com publicação do autor e orientação especializada.
- Estrutura Next.js/React, domínio TypeScript, esquema PostgreSQL e documentação escritos.
- Sintaxe de scripts Node e PowerShell conferida; JSONs válidos e links relativos Markdown sem alvos ausentes.
- Testes matemáticos executáveis com Node 24, sem instalação npm; 9 testes aprovados, 0 falhas, em Node.js 24.16.0.
- Em 12/11/2026, instalação npm concluída e package-lock.json gerado; npm run check aprovou os 9 testes, a verificação de tipos e o build Next.js 16.4.6.
- Servidor de desenvolvimento iniciado em http://127.0.0.1:3000; página inicial respondeu com HTTP 200 e incluiu a identificação institucional. A inspeção visual no Chrome não foi realizada por falta de autorização do controle do aplicativo.
- Ausência de formulário de coleta nesta base indicada no README, página inicial e protocolo.

## Ainda não validado

- Execução do script de criação/publicação: não realizada; o repositório já existente foi publicado pelo fluxo Git normal.
- A coleta com participantes reais e a equivalência psicométrica de uma eventual tradução brasileira ainda não foram avaliadas.
- O painel e as exportações seguem pendentes.

## Testes de aceite a executar durante o desenvolvimento

| Caso | Resultado esperado |
|---|---|
| Todos os itens 1 / todos 7 | Quatro escores 1 / 7 |
| Alterar somente item 16 | Apenas geral muda |
| NA e branco | Não entram na média; contagens permanecem distintas |
| Sem números em um fator | Resultado indisponível e n = 0 |
| Valor 0/8/fração/string numérica | Servidor rejeita |
| Reenvio do mesmo token | Uma submissão, confirmação idempotente |
| Estudo encerrado | Novo envio rejeitado sem alterar dados |
| Sessão com erro no INSERT | Rollback; nenhuma submissão parcial |
| Dois envios concorrentes | Uma submissão consistente |
| Pesquisador de outro estudo | Acesso e exportação negados |
| Exportar e recalcular | Escores coincidem, com precisão preservada |
| Teclado e dispositivo móvel | Formulário utilizável e erros compreensíveis |

## Revisão técnica independente recomendada

Outro membro deve reproduzir os exemplos com cálculo manual ou planilha. Os testes do motor reduzem erros matemáticos; não comprovam validade de tradução, execução real de tarefas ou qualidade da coleta.
