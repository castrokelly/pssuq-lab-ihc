**PONTIFÍCIA UNIVERSIDADE CATÓLICA DO PARANÁ**<br>
PPGIa — Programa de Pós-Graduação em Informática<br>
Mestrado · 2026/02

# Registro de validação e pendências

**Equipe:** [integrantes e contatos institucionais](../README.md#equipe).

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
- Formulário canônico: 16 textos ainda precisam de conferência literal e importação.
- Edição do rascunho, transições de estudo, coleta de respostas, painel e exportação seguem pendentes. Os testes de acesso a rascunhos serão ampliados quando essas operações forem implementadas.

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
