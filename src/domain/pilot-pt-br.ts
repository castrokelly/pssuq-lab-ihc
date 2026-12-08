/** Pré-tradução da tabela 4 de Lewis e Sauro (2021) para o piloto de compreensão. */
export const pilotTitle = "Português brasileiro · pré-tradução experimental";
// A new wording edition gets its own id and immutable study snapshot.
export const pilotCatalogId = "4d45d171-c7a5-4e27-9199-c3b5c8115f25";
export const pilotSource = "Lewis, J. R. & Sauro, J. (2021). Usability and User Experience: Design and Evaluation. Tabela 4, p. 1045 do preprint. DOI 10.1002/9781119636113.ch38.";
export const pilotContent = {
  adaptation: { language: "pt-BR", status: "experimental", version: "piloto-1" },
  instructions: "Pense nas tarefas que acabou de tentar realizar. Para cada afirmação, indique o quanto você concorda com ela. Você pode marcar “Não se aplica”, deixar o item em branco ou acrescentar um comentário.",
  scale: { min: 1, max: 7, minLabel: "Concordo totalmente", maxLabel: "Discordo totalmente", notApplicable: "Não se aplica" },
  items: [
    { number: 1, text: "De modo geral, estou satisfeito(a) com a facilidade de uso deste sistema." },
    { number: 2, text: "Foi simples usar este sistema." },
    { number: 3, text: "Consegui concluir rapidamente as tarefas e os cenários usando este sistema." },
    { number: 4, text: "Eu me senti à vontade ao usar este sistema." },
    { number: 5, text: "Foi fácil aprender a usar este sistema." },
    { number: 6, text: "Acredito que eu poderia me tornar produtivo(a) em pouco tempo usando este sistema." },
    { number: 7, text: "As mensagens de erro do sistema indicaram claramente como eu poderia corrigir os problemas." },
    { number: 8, text: "Sempre que cometi um erro ao usar o sistema, consegui me recuperar do erro com facilidade e rapidez." },
    { number: 9, text: "As informações fornecidas com este sistema (como a ajuda on-line, as mensagens na tela e outros materiais de documentação) eram claras." },
    { number: 10, text: "Foi fácil encontrar as informações de que eu precisava." },
    { number: 11, text: "As informações me ajudaram de forma eficaz a concluir as tarefas e os cenários." },
    { number: 12, text: "As informações estavam organizadas de forma clara nas telas do sistema." },
    { number: 13, text: "A interface deste sistema era agradável.",
      note: "A interface inclui os elementos que você usa para interagir com o sistema. São exemplos o teclado, o mouse, o microfone e as telas, incluindo seus elementos gráficos e a linguagem utilizada." },
    { number: 14, text: "Gostei de usar a interface deste sistema." },
    { number: 15, text: "Este sistema tem todas as funções e todos os recursos que espero que ele ofereça." },
    { number: 16, text: "De modo geral, estou satisfeito(a) com este sistema." },
  ],
};
