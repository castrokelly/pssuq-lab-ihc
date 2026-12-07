# Conferência documental dos 16 itens do PSSUQ v3

[verificável] Kelly Christine Alvarenga de Castro e Gotardo Campara conferiram a redação dos 16 itens na noite de 06/12/2026. Em 07/12, Kelly identificou a cópia usada como a tabela 4 de Lewis e Sauro (2021), em inglês, sem alterações. A ordem, as três subescalas e o escore geral coincidem com o motor do projeto. [Tabela 4 do preprint](https://measuringu.com/wp-content/uploads/2023/10/2021_UsabilityAndUserExperienceDesignAndEvaluation_Chapter38_Preprint.pdf#page=74) · [Motor de cálculo](../src/domain/pssuq.ts)

## Fonte e localização

[verificável] James R. Lewis e Jeff Sauro publicaram o capítulo 38, *Usability and User Experience: Design and Evaluation*, na 5ª edição do *Handbook of Human Factors and Ergonomics*, organizada por Gavriel Salvendy e Waldemar Karwowski, Wiley, 2021. A editora identifica o capítulo pelo DOI 10.1002/9781119636113.ch38. [Registro editorial](https://doi.org/10.1002/9781119636113.ch38)

[verificável] A conferência usou o **preprint dos autores, seção 3.9.5, tabela 4, página 74 do PDF, com 1045 no rodapé**. A tabela identifica a versão 3 do PSSUQ e traz os itens em inglês, as regras de escore e os extremos da escala. A seção também descreve o CSUQ, cuja redação se dirige ao uso em campo ou em levantamentos. A paginação registrada aqui pertence ao preprint. O acesso à edição final da Wiley limitou-se aos dados bibliográficos. [Seção sobre os instrumentos](https://measuringu.com/wp-content/uploads/2023/10/2021_UsabilityAndUserExperienceDesignAndEvaluation_Chapter38_Preprint.pdf#page=72) · [Tabela consultada](https://measuringu.com/wp-content/uploads/2023/10/2021_UsabilityAndUserExperienceDesignAndEvaluation_Chapter38_Preprint.pdf#page=74)

## Ordem e correspondência

[verificável] A coluna v3 segue a tabela 4. A coluna v2 identifica o item correspondente no apêndice de Lewis (2002), que contém 19 itens. Na passagem para a v3, saíram os antigos itens 3, 5 e 13. Os termos em português são descritores para localizar conceitos durante a revisão. O uso com participantes exige o texto do instrumento no idioma escolhido. [Apêndice de Lewis (2002)](https://www.researchgate.net/publication/358303262_Psychometric_Evaluation_of_the_PSSUQ_Using_Data_from_Five_Years_of_Usability_Studies) · [Tabela 4 da v3](https://measuringu.com/wp-content/uploads/2023/10/2021_UsabilityAndUserExperienceDesignAndEvaluation_Chapter38_Preprint.pdf#page=74)

| Item v3 | Item v2 | Conceito para conferência | Entra no cálculo |
|---:|---:|---|---|
| 1 | 1 | Satisfação com a facilidade de uso | SysUse e geral |
| 2 | 2 | Simplicidade de operação | SysUse e geral |
| 3 | 4 | Rapidez percebida para concluir tarefas e cenários | SysUse e geral |
| 4 | 6 | Conforto durante o uso | SysUse e geral |
| 5 | 7 | Facilidade de aprendizagem | SysUse e geral |
| 6 | 8 | Expectativa de alcançar produtividade rapidamente | SysUse e geral |
| 7 | 9 | Orientação das mensagens de erro para corrigir problemas | InfoQual e geral |
| 8 | 10 | Facilidade e rapidez de recuperação após um erro próprio | InfoQual e geral |
| 9 | 11 | Clareza da ajuda, das mensagens e da documentação | InfoQual e geral |
| 10 | 12 | Facilidade de localizar a informação necessária | InfoQual e geral |
| 11 | 14 | Utilidade da informação para concluir as tarefas | InfoQual e geral |
| 12 | 15 | Clareza da organização das informações nas telas | InfoQual e geral |
| 13 | 16 | Impressão de quão agradável é a interface | IntQual e geral |
| 14 | 17 | Apreciação pessoal da experiência de usar a interface | IntQual e geral |
| 15 | 18 | Presença das funções e capacidades esperadas | IntQual e geral |
| 16 | 19 | Satisfação global com o sistema | Somente geral |

[verificável] SysUse reúne os itens de utilidade do sistema (1–6), InfoQual os de qualidade da informação (7–12) e IntQual os de qualidade da interface (13–15). O item 16 participa somente da média geral dos itens 1–16. A escala vai de 1 (concordância máxima) a 7 (discordância máxima). Uma média menor indica percepção mais favorável. [Tabela 4 e nota de escala](https://measuringu.com/wp-content/uploads/2023/10/2021_UsabilityAndUserExperienceDesignAndEvaluation_Chapter38_Preprint.pdf#page=74)

## Versão usada na coleta

[verificável] A migração 006 registra o catálogo inglês, os dois revisores e a data civil informada. Os enunciados vêm da coluna de texto de Q1 a Q16. A definição de interface da nota *b* acompanha Q13. As instruções introdutórias do formulário são da plataforma. O estudo fixa a versão do catálogo quando seu proprietário confirma a abertura. [Catálogo registrado](../db/migrations/006_reviewed_english_pssuq.sql)

[verificável] O SHA-256 dos 16 enunciados, em ordem, codificados em UTF-8 e separados por uma quebra de linha LF, é `30168513e296425091bcd2967c6ecb866641378883e80809f9fcdcdae18ac11c`. O teste verifica a nota de Q13 separadamente e confere o hash de todo o catálogo armazenado no PostgreSQL. [Teste de correspondência](../tests/reviewed-english.postgres.test.ts)
