**PONTIFÍCIA UNIVERSIDADE CATÓLICA DO PARANÁ**<br>
PPGIa — Programa de Pós-Graduação em Informática<br>
Mestrado · 2026/02

# Passo a passo de execução e implementação

**Equipe:** [integrantes e contatos institucionais](../README.md#equipe).

## 1. Ler e confirmar o escopo

Começar por PLANEJAMENTO.md e PROTOCOLO_PSSUQ.md. Confirmar com o professor a aceitação do PSSUQ, a versão 3, o idioma e o que já foi apresentado em 23/10. O roteiro não depende de aprovação para tarefas preparatórias; a coleta depende de texto canônico revisado.

Kelly e Gotardo distribuem as issues conforme o [backlog](BACKLOG.md) e reúnem o feedback disponível das aulas de 13/11, 27/11 e 04/12.

## 2. Preparar o ambiente

Instalar Node.js 24 LTS, Git e, para banco local, Docker Desktop. GitHub CLI é necessário somente para o script de publicação. Usar fontes oficiais dos produtos. Em PowerShell, dentro da pasta pssuq-lab-ihc:

```powershell
node --version
git --version
node --test tests/pssuq.test.ts
npm ci
npm run typecheck
npm run build
npm run dev
```

Abrir http://localhost:3000. A página inicial demonstra resultados de dados sintéticos; não é o formulário do participante. Se o projeto usar versões npm resolvidas diferentes, revisar changelog e preservar o lockfile.

As dependências precisam de rede na primeira preparação do ambiente. O arquivo package-lock.json foi gerado na instalação local de 12/11/2026; preservá-lo no versionamento e usar npm ci no desenvolvimento e na CI. O material da disciplina não impõe versões exatas de pacotes; o lockfile registra a resolução efetiva do projeto.

## 3. Subir e verificar PostgreSQL

Com Docker Desktop iniciado:

```powershell
Copy-Item .env.example .env
docker compose up -d db
docker compose ps
npm run db:apply
npm run db:check
```

As migrações numeradas em `db/migrations` são aplicadas em ordem. Repetir `db:apply` confere o hash de cada migração já aplicada. Use `npm run test:db` para verificar o acesso por conta e a persistência de rascunhos no banco de desenvolvimento.

Não é necessário Docker se houver PostgreSQL acessível: configurar DATABASE_URL em .env e executar os scripts. Nunca commitar .env. As credenciais de exemplo são locais e não servem para hospedagem pública.

## 4. Publicar o repositório no GitHub

**Repositório:** [castrokelly/pssuq-lab-ihc](https://github.com/castrokelly/pssuq-lab-ihc). O histórico do projeto integra os commits da base técnica e da documentação ao commit inicial criado no GitHub. Os comandos abaixo permitem enviar novas atualizações ao remoto.

Conferir primeiro a configuração do remoto:

```powershell
git remote -v
```

Se uma cópia local ainda não tiver origin configurado, adicionar uma única vez:

```powershell
git remote add origin https://github.com/castrokelly/pssuq-lab-ihc.git
```

Revisar o estado local e publicar a branch main em ambiente autenticado:

```powershell
git status
git push -u origin main
```

Se for necessário autenticar com GitHub CLI, executar `gh auth login` antes do envio. Publicar apenas código, documentação e exemplos sintéticos.

O script `scripts/publicar-github.ps1` cria um novo repositório e recusa um já existente; não se aplica à publicação neste remoto. Após o push, conferir que README e docs estão no GitHub. Só então o requisito de código no GitHub está atendido.

Se Gotardo precisar de acesso ao repositório, confirmar com ele o nome de usuário antes de enviar o convite.

## 5. Congelar o instrumento

1. Conferir os 16 textos do PSSUQ v3 com a tabela identificada na [conferência documental](CONFERENCIA_PSSUQ_V3.md).
2. Preparar o conteúdo com `instructions`, `scale` e `items`. Cada item tem `number` e `text`, em ordem de 1 a 16. Preservar a definição de interface associada ao item 13 no campo `note` do item ou nas instruções, e exibi-la no futuro formulário. A escala documenta `min` 1, `max` 7, `minLabel` “Strongly agree”, `maxLabel` “Strongly disagree” e `notApplicable` “Not applicable” ou sua abreviação.
3. Para `content_sha256`, calcular SHA-256 sobre os bytes UTF-8 de `content::text` do PostgreSQL, após a conversão do JSON em `jsonb`. Isso torna o resultado independente da indentação do arquivo de entrada.
4. Kelly e Gotardo conferem os itens na fonte e revisam a correspondência dos fatores.
5. Persistir snapshot e registrar protocol_reviewed_at.
6. Impedir alteração em snapshot usado; novos textos exigem novo snapshot.
7. Não liberar OPEN sem snapshot revisado, tarefas e versão do sistema.

Os testes matemáticos podem rodar antes dessa etapa. A redação dos itens não deve ser inventada para viabilizar uma demonstração.

## 6. Construir gestão de estudos

Para testar a gestão em desenvolvimento, execute `npm run pesquisador:criar -- "Pesquisador de teste"`, inicie a aplicação e entre em `/estudos` com a chave exibida. Crie um rascunho, abra **Editar rascunho**, altere uma tarefa e confirme o novo valor após recarregar a ficha. Para conferir alterações concorrentes, abra o mesmo rascunho em duas abas, salve na primeira e tente salvar na segunda. A segunda deve conservar o texto digitado e oferecer acesso à versão vigente.

Aceite: uma conta não lê, edita, analisa ou exporta estudos de outra. Um estudo aberto não permite alterar idioma, instrumento, tarefas ou sistema avaliado. Alteração de escopo exige novo estudo.

## 7. Construir a coleta

Criar sessão com token imprevisível, guardar somente hash e entregar o token apenas ao participante. Exibir informações e tarefas do estudo. Após a sessão de uso, disponibilizar questionário canônico.

Implementar cada item como grupo semântico de controles, com nome e número acessíveis. Manter ordem 1–16, extremos originais e NA separado. Sem seleção prévia; oferecer revisão de brancos sem obrigar respostas numéricas.

Enviar array com 16 posições: inteiro 1–7, NA ou null. O servidor valida tudo. Gravar as 16 respostas e marcar submissão na mesma transação; reenvio não duplica. Encerramento do estudo bloqueia novos envios.

## 8. Construir a análise

Usar src/domain/pssuq.ts no servidor. Calcular escores por sessão; depois calcular resumo entre pessoas. Exibir quatro escalas, n de cada uma, desvio padrão quando definido, cobertura, distribuição das alternativas e contagens separadas de NA/branco.

Adicionar gráficos simples e tabela equivalente. Manter escala 1–7 e indicação “menor é melhor”. Não exibir classificação automática de qualidade.

Aceite manual: o vetor sintético dos testes deve produzir geral 2,125, SysUse 1, InfoQual 2 e IntQual 3 em painel e exportação.

## 9. Construir exportação

Implementar CSV e JSON autorizados. Conservar dados brutos, estados, versão, idioma, hash e versão do cálculo. Não exportar tokens. Conferir escape de texto e formato de números/datas.

Recalcular uma exportação em planilha ou script independente, sem reutilizar as médias já exportadas como entrada. Comparar com o painel. Registrar evidência no relatório.

## 10. Testar integração e usabilidade

Executar:

```powershell
npm test
npm run typecheck
npm run build
npm run db:apply
npm run db:check
```

Acrescentar testes de integração para constraints, cardinalidade de 16 respostas, rollback, concorrência/idempotência, autorização, fechamento da coleta e exportação.

Executar percurso real em navegador: criar estudo → abrir → realizar tarefas → responder → confirmar → ver painel → exportar. Testar teclado e tela móvel. Fazer piloto formativo sugerido de 3–5 pessoas e corrigir problemas prioritários. Não chamar esse piloto de validação psicométrica.

## 11. Preparar entrega em 11/12

1. Registrar release v1.0.0 após os critérios de pronto.
2. Preparar apresentação: problema e instrumento; regras; arquitetura; demonstração; limites.
3. Demonstrar o exemplo manual e os testes do motor.
4. Mostrar histórico e organização do GitHub.
5. Manter banco local e dados sintéticos para contingência sem internet.
6. Conferir licença, créditos e links de execução no README.
7. Verificar o tempo disponível com o professor; 10–12 minutos é somente sugestão deste plano.

## 12. Publicar a plataforma web

O provedor escolhido é **DigitalOcean**, com domínio pretendido **pssuq.org**, conforme decisão de Kelly registrada em 12/11/2026. Seguir [PUBLICACAO_DIGITALOCEAN.md](PUBLICACAO_DIGITALOCEAN.md) para definir o serviço, validar build e banco, configurar a origem, conferir domínio/HTTPS e registrar a publicação. Essa decisão não significa que a infraestrutura ou o domínio já estejam operacionais. Conferir também [licenciamento e plataformas comparáveis](ANALISE_LICENCIAMENTO_E_PLATAFORMAS.md).

## 13. Trabalho diário do grupo

Criar branch por tarefa, implementar um comportamento verificável, testar, abrir pull request e solicitar revisão de outro membro. Alterações no instrumento exigem revisão metodológica. Não fazer toda a publicação somente na véspera: o acompanhamento da disciplina é contínuo.
