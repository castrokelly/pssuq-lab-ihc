**PONTIFÍCIA UNIVERSIDADE CATÓLICA DO PARANÁ**<br>
PPGIa — Programa de Pós-Graduação em Informática<br>
Mestrado · 2026/02

# PSSUQ Lab · Fundamentos da IHC

Ferramenta acadêmica para gerenciar estudos e coletar, analisar e exportar avaliações com o **Post-Study System Usability Questionnaire (PSSUQ), versão 3**.

**Disciplina:** Fundamentos da Interação Humano-Computador · **Professor:** Dr. Leo Natan Paschoal · **Apresentação final:** 11/12/2026.

## Equipe

| Integrante | E-mail institucional |
|---|---|
| Gotardo Campara | [gotardo.campara@pucpr.edu.br](mailto:gotardo.campara@pucpr.edu.br) |
| Kelly Christine Alvarenga de Castro | [christine.kelly@pucpr.edu.br](mailto:christine.kelly@pucpr.edu.br) |

**Registro de 06/12/2026.** Andrey Nery Lima Bonat deixou o grupo. Kelly e Gotardo assumem os próximos passos, a apresentação e a entrega final de 11/12/2026.

## Usar a ferramenta

Acesse [Meus estudos](https://pssuq.org/estudos) com a chave de pesquisador. Cadastre o sistema, descreva as tarefas e abra a coleta. Cada convite identifica uma sessão. Depois de experimentar as tarefas, o participante responde aos 16 itens. A ficha do estudo reúne o relatório, os comentários e as exportações CSV e JSON.

## Documentação técnica

- [Protocolo de aplicação e cálculo](docs/PROTOCOLO_PSSUQ.md)
- [Conferência dos itens originais](docs/CONFERENCIA_PSSUQ_V3.md)
- [Pré-tradução experimental brasileira](docs/PRE_TRADUCAO_PSSUQ_V3_PT_BR.md)
- [Arquitetura e persistência](docs/ARQUITETURA.md)
- [Fontes](docs/FONTES.md)

## Demonstração com dados sintéticos

Para uma simulação em sala, use uma conta de pesquisador criada pelo administrador com `npm run pesquisador:criar -- "Nome do pesquisador"`. A saída mostra o UUID que identifica a conta no banco e a chave pessoal que permite entrar em `/entrar`. Guarde a chave em particular. Em **Meus estudos**, crie um estudo separado para a turma, descreva as tarefas, abra a coleta e gere um convite por participante. Cada aluno entra pelo seu próprio link. O pesquisador pode encerrar a coleta e arquivar o estudo pela ficha. Para salvar o resultado, abra **Resultados do estudo → Imprimir / salvar em PDF** e selecione **Salvar como PDF** no navegador.

Após configurar o PostgreSQL e criar uma conta, execute `node --env-file-if-exists=.env scripts/preparar-demonstracao.mjs`. Escolha a conta responsável. O utilitário lista os estudos dessa conta e permite excluir os testes selecionados por UUID. Pressione Enter para preservar todos. A transação cria a **Área do Aluno da Universidade Fictícia X**, encerra a coleta e verifica 30 sessões distintas. Repetir o comando para a mesma conta preserva o estudo demonstrativo. Em **Meus estudos**, abra o relatório e compare as três dimensões com a média geral. Os dados são artificiais.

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

O comando `npm run check` verifica domínio, tipos e build. Com o banco de desenvolvimento preparado, `npm run test:db` executa os testes de integração. Use credenciais próprias na hospedagem.

## Regra central

O instrumento usa 16 itens ordenados, escala original de 1 a 7, com **1 = concordo totalmente** e **7 = discordo totalmente**; menor é melhor. Geral = itens 1–16; SysUse = 1–6; InfoQual = 7–12; IntQual = 13–15. O item 16 entra somente no geral. Calcular médias das respostas numéricas disponíveis, sem converter NA em zero ou em 4. A [documentação metodológica](docs/PROTOCOLO_PSSUQ.md) distingue protocolo e escolhas da aplicação.

## Licenciamento

Material autoral deste projeto sob **[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)**. O código autoral também está disponível, alternativamente, sob [MIT](LICENSE-CODE-MIT), para facilitar reutilização como software. Instrumento PSSUQ, artigos, marcas e dependências permanecem sob seus próprios direitos; não são relicenciados pelo grupo. Consulte [LICENSE.md](LICENSE.md) e [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Os avisos de licença e o campo `contributors` do pacote registram os créditos da base original. Para atribuir esse material, use “PSSUQ Lab — Andrey Nery Lima Bonat, Gotardo Campara e Kelly Christine Alvarenga de Castro, 2026. CC BY-SA 4.0. Informar alterações e preservar a atribuição.”
