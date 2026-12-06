"use client";

import { useState } from "react";
import { SCALES, scorePSSUQ } from "../domain/pssuq";
import type { Answer, ScaleName } from "../domain/pssuq";
import styles from "./score-example.module.css";

const examples = [
  {
    label: "Resposta completa",
    answers: [...Array<Answer>(6).fill(1), ...Array<Answer>(6).fill(2), 3, 3, 3, 7],
    description: "Uma pessoa marcou 1 nos itens 1 a 6, 2 nos itens 7 a 12 e 3 nos itens 13 a 15. No item 16, marcou 7.",
    interpretation: "A utilidade do sistema recebeu a avaliação mais favorável (1). A média da interface (3) indica onde vale investigar a experiência desta pessoa.",
  },
  {
    label: "Com itens ausentes",
    answers: [1, 3, "NA", ...Array<Answer>(13).fill(null)],
    description: "Uma pessoa marcou 1 no primeiro item, 3 no segundo e “não se aplica” no terceiro. Deixou os outros 13 em branco.",
    interpretation: "Só os dois primeiros itens têm resposta numérica. É possível calcular o escore geral e o de utilidade do sistema. As outras duas escalas ficam sem média.",
  },
] satisfies { label: string; answers: Answer[]; description: string; interpretation: string }[];

const scales: { key: ScaleName; label: string }[] = [
  { key: "overall", label: "Geral" },
  { key: "sysUse", label: "Utilidade do sistema" },
  { key: "infoQual", label: "Qualidade da informação" },
  { key: "intQual", label: "Qualidade da interface" },
];

const formatMean = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 });

export default function ScoreExample() {
  const [selected, setSelected] = useState(0);
  const example = examples[selected];
  const scores = scorePSSUQ(example.answers);
  const total = example.answers.reduce<number>((sum, answer) => sum + (typeof answer === "number" ? answer : 0), 0);

  return (
    <div className={styles.example}>
      <fieldset className={styles.picker}>
        <legend>Exemplo com dados fictícios</legend>
        <div className={styles.options}>
          {examples.map(({ label }, index) => (
            <button key={label} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <p className={styles.description}>{example.description}</p>
      <table className={styles.results}>
        <caption className={styles.srOnly}>{example.label} · Médias e itens com resposta numérica</caption>
        <thead>
          <tr><th scope="col">Escala</th><th scope="col">Média</th><th scope="col">Cobertura</th></tr>
        </thead>
        <tbody>
          {scales.map(({ key, label }) => {
            const score = scores[key];
            const items = SCALES[key];
            return (
              <tr key={key}>
                <th scope="row">{label}<small>Itens {items[0]}–{items[items.length - 1]}</small></th>
                <td>{score.mean === null ? "Sem média" : formatMean.format(score.mean)}</td>
                <td>{score.nAnswered} de {score.nItems}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={styles.note}>A cobertura indica quantos itens de cada escala receberam uma resposta numérica.</p>

      <div className={styles.calculation} aria-live="polite" aria-atomic="true">
        <strong>Média geral</strong>
        <span className={styles.equation}>
          {scores.overall.mean === null
            ? "Sem média"
            : `${total} ÷ ${scores.overall.nAnswered} = ${formatMean.format(scores.overall.mean)}`}
        </span>
        <p>{example.interpretation}</p>
      </div>
    </div>
  );
}
