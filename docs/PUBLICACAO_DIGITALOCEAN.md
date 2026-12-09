**PONTIFÍCIA UNIVERSIDADE CATÓLICA DO PARANÁ**<br>
PPGIa - Programa de Pós-Graduação em Informática<br>
Mestrado - 2026/02

# Publicação na DigitalOcean e domínio pssuq.org

**Decisão registrada em:** 12/11/2026.
**Solicitante e responsável pela decisão:** Kelly Christine Alvarenga de Castro.
**Equipe:** [integrantes e contatos institucionais](../README.md#equipe).

## 1. Decisão confirmada

Kelly informou que publicará a plataforma web **PSSUQ Lab na DigitalOcean, utilizando o domínio pssuq.org**. Em complemento, informou que **já verificou o domínio e fará seu registro pela Cloudflare**.

| Elemento | Registro |
|---|---|
| Provedor de hospedagem escolhido | DigitalOcean |
| Registrador escolhido | Cloudflare Registrar |
| DNS autoritativo | Cloudflare, confirmado em 06/12/2026 |
| Domínio pretendido | pssuq.org |
| URL canônica pretendida | https://pssuq.org |
| Repositório de código | https://github.com/castrokelly/pssuq-lab-ihc |
| Aplicação | Next.js e React |
| Persistência obrigatória | PostgreSQL |
| Estado da publicação | Em 08/12/2026, a home em HTTPS exibiu os convites em lote, o checklist e o piloto em português da versão `droplet-20261208.1`. A validação da área do pesquisador está no [registro de testes](VALIDACAO.md). |
| Verificação do domínio | Na consulta inicial de 06/12/2026, servidores de nomes da Cloudflare e nenhum registro A ou AAAA na raiz |
| Registro do domínio | Cloudflare, Inc., em 12/11/2026, segundo o RDAP de .org |
| Serviço e região na DigitalOcean | Droplet existente em NYC3, com Nginx do ServerPilot e PostgreSQL local |
| Licença | Material autoral CC BY-SA 4.0; código também disponível em MIT, conforme LICENSE.md |

A fonte pública confirma o registro do domínio. O acesso à zona DNS precisa ser verificado na conta da equipe. [RDAP de .org](https://rdap.publicinterestregistry.org/rdap/domain/pssuq.org)

## 2. Proposta técnica dentro do provedor

### Publicação no Droplet existente

Em 06/12, Kelly definiu que a publicação deve reutilizar os recursos atuais. Qualquer gasto adicional com banco depende de autorização específica. O destino é o Droplet Ubuntu 24.04 em NYC3 com Nginx do ServerPilot. O pacote Linux com Node 24 e a aplicação compilada é produzido no GitHub para evitar consumo de memória de build no servidor.

O [instalador do Droplet](../scripts/publicar-droplet.sh) verifica o pacote pelo SHA-256, usa um usuário de serviço e um banco PostgreSQL local exclusivos, aplica as migrações e configura o domínio no proxy. O backend escuta somente em loopback. O certificado é emitido quando a validação HTTP já alcança o Droplet. Reexecutar o mesmo instalador após a propagação conclui o HTTPS. O login de pesquisador usa as contas provisionadas pela equipe no banco de produção.

A retenção definida em 08/12 é de uma versão instalada. Após verificar o serviço e o HTTPS da origem, o instalador remove as versões gerenciadas anteriores. Para limpar instalações já existentes, use o instalador da revisão correspondente à aplicação em execução com a opção `--limpar-versoes-anteriores`. Esse modo verifica a versão e executa somente a limpeza. A remoção se limita aos diretórios de versões da aplicação em `/opt/pssuq-lab`. O PostgreSQL mantém os estudos e as respostas em armazenamento próprio.

### Alternativa com App Platform

Usar **DigitalOcean App Platform para o serviço Node.js/Next.js** e **PostgreSQL gerenciado** como opção inicial a validar pelo grupo. A documentação oficial confirma suporte a aplicações Next.js, domínio próprio e conexão a PostgreSQL. App Platform e banco gerenciado são uma proposta de implementação; o pedido do usuário fixou o provedor e domínio, não o produto, região ou plano de cobrança.

A aplicação precisa de execução no servidor para a futura API, autenticação e persistência. A publicação como site puramente estático não cobre esses requisitos.

| Componente | Planejamento |
|---|---|
| Código-fonte | Branch de entrega revisada no GitHub |
| Runtime | Node.js 24.x, após confirmar compatibilidade das dependências e do buildpack |
| Build | Instalação reproduzível a partir de package-lock.json e npm run build |
| Execução | Serviço Next.js escutando em 0.0.0.0 na porta configurada pela plataforma |
| Banco | PostgreSQL persistente; conexão no servidor, com TLS e validação de certificado conforme o serviço |
| Configuração pública | APP_URL=https://pssuq.org em produção; localhost permanece no exemplo de desenvolvimento |
| Segredos | Credenciais de banco e autenticação configuradas no provedor, fora do repositório |
| Domínio | Mapear pssuq.org ao app e definir redirecionamentos após confirmar controle do DNS |
| Dados | Isolamento por pesquisador, retenção definida, backup e teste de restauração |
| Observabilidade | Logs sem respostas brutas, tokens ou credenciais; verificação de saúde |

O manifesto [App Platform](../.do/app.yaml) configura o serviço web com Node 24.x. O comando `npm run start:deploy` aplica as migrações pendentes e inicia o Next.js na porta recebida em `PORT`. A aplicação e as migrações usam as mesmas variáveis de conexão e a CA do PostgreSQL.

O manifesto usa a região `nyc` e referencia um cluster gerenciado `pssuq-db` com banco e usuário `pssuq`. Para aplicá-lo, o cluster, o banco e esse usuário devem existir na conta. Ao reutilizar infraestrutura, ajuste esses valores e a região ao recurso real. Configure na Cloudflare o destino exibido pela DigitalOcean para o app implantado.

Não imprimir DATABASE_URL em logs para verificar a configuração. Conferir conectividade com consulta de saúde sem expor credenciais.

## 3. Etapas até a entrega com coleta

1. Concluir e revisar o formulário canônico, gestão de estudos, autorização e coleta.
2. Validar testes, tipos e build com o lockfile versionado.
3. Definir o produto DigitalOcean, região, recursos, backups e orçamento.
4. Confirmar o acesso de administração à zona DNS registrada na Cloudflare.
5. Preparar o serviço Next.js e PostgreSQL com segredos próprios para produção.
6. Definir a migração de banco como etapa de implantação, executada uma única vez por versão.
7. Validar o fluxo completo com dados sintéticos em ambiente de preparação.
8. Adicionar o domínio na DigitalOcean, configurar na Cloudflare os registros DNS indicados pelo serviço e verificar HTTPS.
9. Configurar URLs de autenticação e redirecionamentos para a origem correta.
10. Verificar isolamento dos estudos, exportação, retenção e restauração.
11. Publicar a versão aprovada e registrar URL, commit, data, região e responsáveis efetivos.

O registro pela Cloudflare utiliza nameservers da Cloudflare; a hospedagem da aplicação permanece na DigitalOcean. Configurações de DNS e certificados dependem do serviço selecionado e da zona real. A documentação consultada registra uma limitação de DNSSEC em domínios associados à App Platform. Se isso se aplicar ao domínio, reavaliar a arquitetura ou encaminhar a configuração específica; não alterar proteção de DNS automaticamente.

## 4. Apresentação pública e créditos

Apresentar o sistema como plataforma independente de autoria do grupo, com referências ao instrumento e suas versões. A ligação acadêmica com o PPGIa/PUCPR não equivale, por si só, a endosso institucional da operação pública.

Manter visíveis:
- autoria da plataforma e contato responsável;
- atribuição do PSSUQ e referência da versão utilizada;
- licença da documentação e do código, com exclusões de direitos de terceiros;
- informação de independência em relação à IBM e ao autor do instrumento;
- política de privacidade e condições de participação/uso dos estudos;
- distinção entre demonstração com dados sintéticos e coleta real.

## 5. Critérios de publicação

- [ ] Build e testes da versão de entrega aprovados.
- [ ] Instrumento e idioma revisados; snapshot congelado.
- [ ] Autenticação e autorização testadas no servidor.
- [ ] Banco, migrações, backup e restauração verificados.
- [ ] Domínio sob controle do responsável e avaliação do nome concluída.
- [x] Em 06/12/2026, HTTPS respondeu no domínio principal. HTTP e HTTPS com www redirecionaram para https://pssuq.org/ com código 301.
- [ ] APP_URL e callbacks de autenticação corretos.
- [ ] Segredos fora do Git e dos logs.
- [ ] Créditos, licenças, privacidade e contato publicados.
- [ ] Fluxo criar estudo -> coletar -> analisar -> exportar validado.
- [x] Guia público verificado em 06/12/2026, revisão `807276a`, [release droplet-20261206.2](https://github.com/castrokelly/pssuq-lab-ihc/releases/tag/droplet-20261206.2).
- [x] Edição de rascunhos publicada em 07/12/2026, revisão `4c7c092`, [release droplet-20261207.1](https://github.com/castrokelly/pssuq-lab-ihc/releases/tag/droplet-20261207.1).

## 6. Documentação oficial consultada em 12/11/2026

- Node.js/Next.js no buildpack: https://docs.digitalocean.com/products/app-platform/reference/buildpacks/nodejs/
- Domínios e DNS na App Platform: https://docs.digitalocean.com/products/app-platform/how-to/manage-domains/
- Banco e pools PostgreSQL: https://docs.digitalocean.com/products/app-platform/how-to/connect-pg-pools/
- Registro e nameservers Cloudflare: https://developers.cloudflare.com/registrar/get-started/register-domain/
