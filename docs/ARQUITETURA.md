# Arquitetura do PSSUQ Lab

A interface React usa o App Router do Next.js. As páginas e ações em `src/app` recebem entradas e apresentam resultados. Os módulos em `src/server` controlam o acesso e executam consultas parametrizadas pelo driver `pg`. As migrações em `db/migrations` definem o esquema PostgreSQL.

| Fluxo | Implementação | Decisão |
|---|---|---|
| Acesso do pesquisador | `src/server/researcher-sessions.ts` e `researcher-auth.ts` | A sessão identifica o responsável pelas operações nos estudos. |
| Estudo e roteiro | `src/server/studies.ts` | A edição ocorre em rascunho. A abertura associa uma versão revisada do questionário ao estudo. |
| Aplicação | `src/server/participants.ts` | O convite individual identifica a sessão. O envio transacional registra as respostas e conclui a participação. |
| Análise | `src/domain/pssuq.ts` e `src/server/study-results.ts` | O relatório usa sessões enviadas e calcula cada escala por participante antes de agregar. |
| Exportação | Rotas em `src/app/estudos` | O pesquisador exporta os dados de seu estudo em CSV ou JSON. |

O instrumento, a escala e o tratamento de respostas ausentes estão no [protocolo](PROTOCOLO_PSSUQ.md). O estudo sintético usa as mesmas tabelas e o mesmo cálculo da coleta regular. Os testes de domínio e de integração estão em `tests`.
