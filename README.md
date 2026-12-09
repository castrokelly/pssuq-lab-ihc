**PONTIFÍCIA UNIVERSIDADE CATÓLICA DO PARANÁ**<br>
PPGIa — Programa de Pós-Graduação em Informática<br>
Mestrado · 2026/02

# PSSUQ Lab · Fundamentos da IHC

Ferramenta acadêmica planejada para gerenciar estudos e coletar, analisar e exportar avaliações com o **Post-Study System Usability Questionnaire (PSSUQ), versão 3**.

**Disciplina:** Fundamentos da Interação Humano-Computador · **Professor:** Dr. Leo Natan Paschoal · **Apresentação final:** 11/12/2026.

## Equipe

| Integrante | E-mail institucional |
|---|---|
| Gotardo Campara | [gotardo.campara@pucpr.edu.br](mailto:gotardo.campara@pucpr.edu.br) |
| Kelly Christine Alvarenga de Castro | [christine.kelly@pucpr.edu.br](mailto:christine.kelly@pucpr.edu.br) |

**Registro de 06/12/2026.** Andrey Nery Lima Bonat deixou o grupo. Kelly e Gotardo assumem os próximos passos, a apresentação e a entrega final de 11/12/2026.

## Comece por aqui

1. [Planejamento completo](docs/PLANEJAMENTO.md): requisitos da disciplina, escopo, cronograma, responsáveis, backlog e critérios de aceite.
2. [Protocolo metodológico](docs/PROTOCOLO_PSSUQ.md): versão, aplicação, escala, itens por fator, ausências e interpretação.
3. [Execução e implementação](docs/PASSO_A_PASSO.md): ambiente, comandos, sequência de desenvolvimento e roteiro de demonstração.
4. [Arquitetura e contratos](docs/ARQUITETURA.md): entidades, rotas, integridade e decisões técnicas.
5. [Pesquisa e referências](docs/FONTES.md): fontes primárias, achados confirmados e limitações de acesso.
6. [Backlog](docs/BACKLOG.md) e [validação](docs/VALIDACAO.md).
7. [Publicação na DigitalOcean e domínio pssuq.org](docs/PUBLICACAO_DIGITALOCEAN.md): decisão registrada, arquitetura proposta e preparação.
8. [Licenciamento, domínio e plataformas comparáveis](docs/ANALISE_LICENCIAMENTO_E_PLATAFORMAS.md): pesquisa e limites do uso do instrumento e do nome.

## Estado desta entrega

Em **06/12/2026**, a equipe verificou no domínio público o acesso por chave individual, a criação de um estudo e a consulta aos próprios rascunhos. A home explica como aplicar o PSSUQ e permite comparar os quatro escores de respostas sintéticas completas e incompletas. A versão `droplet-20261207.1` acrescenta a edição de rascunhos com controle de alterações concorrentes e a abertura com uma versão revisada do instrumento. O [registro de validação](docs/VALIDACAO.md) apresenta os resultados no domínio público e no ambiente local.

[verificável] Kelly e Gotardo conferiram os 16 itens em inglês na tabela 4 de Lewis e Sauro (2021). Ao abrir um novo estudo, o pesquisador escolhe o original inglês ou a pré-tradução experimental para um piloto em português brasileiro. Pode gerar e compartilhar convites individuais em lote. O participante consulta o sistema pelo link do roteiro, marca cada tentativa e seleciona **Responder ao PSSUQ**. Na ficha, o pesquisador consulta os escores e a distribuição por item, exporta CSV e JSON, encerra a coleta e arquiva o estudo. [Conferência do inglês](docs/CONFERENCIA_PSSUQ_V3.md) · [Pré-tradução completa](docs/PRE_TRADUCAO_PSSUQ_V3_PT_BR.md) · [Registro de validação](docs/VALIDACAO.md)

O repositório do projeto é [castrokelly/pssuq-lab-ihc](https://github.com/castrokelly/pssuq-lab-ihc). O início previsto da execução do planejamento é **23/10/2026**, com entrega final em **11/12/2026**. Os comandos para conferir o remoto e enviar atualizações estão no [passo a passo](docs/PASSO_A_PASSO.md#4-publicar-o-repositório-no-github).

## Produção

O [guia público do PSSUQ Lab](https://pssuq.org/) está hospedado no Droplet da DigitalOcean. A [versão com edição de rascunhos](https://github.com/castrokelly/pssuq-lab-ihc/releases/tag/droplet-20261207.1) foi conferida no domínio em 07/12/2026. O [registro de publicação](docs/PUBLICACAO_DIGITALOCEAN.md) identifica a revisão e o ambiente.

## Tecnologias

Obrigatórias no material: **Next.js, React e PostgreSQL**, com código no GitHub. Escolhas do grupo propostas neste plano: TypeScript, App Router, driver `pg`, SQL versionado e testes nativos do Node.js. Não são exigências adicionais do professor.

## Executar

Pré-requisito recomendado: Node.js 24 LTS. O motor e seus testes não precisam de instalação:

```powershell
node --test tests/pssuq.test.ts
```

Para a página Next.js:

```powershell
npm ci
npm run dev
```

Abra http://localhost:3000. A primeira instalação foi concluída em **12/11/2026** e gerou `package-lock.json`; preserve esse arquivo para reproduzir as versões com `npm ci`. Nessa execução, os 9 testes, a verificação de tipos e o build Next.js passaram, e a página inicial respondeu com HTTP 200. A visualização da primeira página não exige PostgreSQL ou arquivo `.env`.

Para PostgreSQL local, com Docker Desktop instalado e iniciado:

```powershell
Copy-Item .env.example .env
docker compose up -d db
npm run db:apply
npm run db:check
```

Com as migrações aplicadas, crie uma conta local de demonstração e inicie a aplicação. Cada execução de `pesquisador:criar` cria uma conta distinta e exibe sua chave individual uma vez.

```powershell
npm run pesquisador:criar -- "Pesquisador de demonstração"
npm run dev
```

Na página inicial, escolha **Acessar meus estudos**, entre com a chave e selecione **Novo estudo**. Salve o rascunho e volte a **Meus estudos** para consultá-lo. Guarde a chave para os próximos acessos à mesma conta. A sessão dura oito horas e pode ser encerrada com **Sair**.

O comando `npm run check` verifica domínio, tipos e build. Com o banco de desenvolvimento preparado, `npm run test:db` executa os testes de integração. Use credenciais próprias na hospedagem. [Passo a passo](docs/PASSO_A_PASSO.md)

## Regra central

O instrumento usa 16 itens ordenados, escala original de 1 a 7, com **1 = concordo totalmente** e **7 = discordo totalmente**; menor é melhor. Geral = itens 1–16; SysUse = 1–6; InfoQual = 7–12; IntQual = 13–15. O item 16 entra somente no geral. Calcular médias das respostas numéricas disponíveis, sem converter NA em zero ou em 4. A [documentação metodológica](docs/PROTOCOLO_PSSUQ.md) distingue protocolo e escolhas da aplicação.

## Licenciamento

Material autoral deste projeto sob **[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)**. O código autoral também está disponível, alternativamente, sob [MIT](LICENSE-CODE-MIT), para facilitar reutilização como software. Instrumento PSSUQ, artigos, marcas e dependências permanecem sob seus próprios direitos; não são relicenciados pelo grupo. Consulte [LICENSE.md](LICENSE.md) e [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Os avisos de licença e o campo `contributors` do pacote registram os créditos da base original. Para atribuir esse material, use “PSSUQ Lab — Andrey Nery Lima Bonat, Gotardo Campara e Kelly Christine Alvarenga de Castro, 2026. CC BY-SA 4.0. Informar alterações e preservar a atribuição.”
