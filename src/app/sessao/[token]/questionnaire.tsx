"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { ParticipantSession } from "@/server/participants";
import { sendResponses } from "./actions";
import styles from "./session.module.css";

type Instrument = Extract<ParticipantSession, { status: "TASKS_FINISHED" }>["instrument"];

export default function Questionnaire({ token, language, instrument }: { token: string; language: string; instrument: Instrument }) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [comments, setComments] = useState<Record<number, string>>({});
  const [reviewing, setReviewing] = useState(false);
  const [error, action, pending] = useActionState(sendResponses.bind(null, token), "");
  const heading = useRef<HTMLHeadingElement>(null);
  const changedStep = useRef(false);
  const { items, instructions, scale } = instrument;
  const values = Array.from({ length: scale.max - scale.min + 1 }, (_, index) => String(scale.min + index));

  function changeStep(review: boolean) {
    changedStep.current = true;
    setReviewing(review);
  }
  useEffect(() => {
    if (changedStep.current) heading.current?.focus();
  }, [reviewing]);

  if (reviewing) {
    const blank = items.filter(({ number }) => !answers[number]).length;
    const na = items.filter(({ number }) => answers[number] === "NA").length;
    return (
      <section aria-labelledby="revisao">
        <h2 id="revisao" tabIndex={-1} ref={heading}>Revise suas respostas</h2>
        <p>Respostas numéricas: {items.length - blank - na}. Não se aplica: {na}. Em branco: {blank}.</p>
        <ol className={styles.review}>
          {items.map(({ number, text }) => {
            const choice = answers[number];
            return (
              <li key={number}>
                <span lang={language}>{text}</span>
                <strong lang={choice === "NA" ? language : undefined}>{choice === "NA" ? scale.notApplicable : choice || "Em branco"}</strong>
                {comments[number] && <p className={styles.prose}>{comments[number]}</p>}
              </li>
            );
          })}
        </ol>
        <p>Ao confirmar, você conclui a sessão. As respostas podem ser enviadas com itens em branco.</p>
        <form action={action}>
          {items.map(({ number }) => (
            <div key={number} hidden>
              <input type="hidden" name={`answer-${number}`} value={answers[number] || ""} />
              <input type="hidden" name={`comment-${number}`} value={comments[number] || ""} />
            </div>
          ))}
          <input type="hidden" name="confirm" value="yes" />
          {error && <p role="alert" className="study-error">{error}</p>}
          <div className="study-actions">
            <button type="button" className="study-link-button" disabled={pending} onClick={() => changeStep(false)}>Voltar às respostas</button>
            <button type="submit" className="study-button" disabled={pending}>{pending ? "Enviando…" : "Confirmar envio"}</button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section aria-labelledby="instrucoes">
      <h2 id="instrucoes" tabIndex={-1} ref={heading}>Instruções</h2>
      <p lang={language} className={styles.prose}>{instructions}</p>
      <p>Você pode deixar itens em branco e acrescentar um comentário a qualquer resposta.</p>
      {items.map(({ number, text, note }) => {
        const choice = answers[number] || "";
        const scaleId = `scale-${number}`;
        const noteId = `note-${number}`;
        return (
          <fieldset key={number} className={styles.item} aria-describedby={note ? `${noteId} ${scaleId}` : scaleId}>
            <legend lang={language}>{number}. {text}</legend>
            {note && <p id={noteId} lang={language} className={styles.prose}>{note}</p>}
            <p id={scaleId} lang={language} className={styles.scale}><span>{scale.min} — {scale.minLabel}</span><span>{scale.max} — {scale.maxLabel}</span></p>
            <div className={styles.options}>
              {[...values, "NA"].map((value) => (
                <label key={value} lang={language} data-na={value === "NA" || undefined}>
                  <input type="radio" id={`item-${number}-${value}`} name={`answer-${number}`} value={value} checked={choice === value}
                    onChange={() => setAnswers({ ...answers, [number]: value })} />
                  {value === "NA" ? scale.notApplicable : value}
                </label>
              ))}
            </div>
            <div className={styles.itemActions}>
              <details>
                <summary>Comentário opcional</summary>
                <textarea rows={2} aria-label={`Comentário do item ${number}`} maxLength={2000}
                  value={comments[number] || ""} onChange={(event) => setComments({ ...comments, [number]: event.target.value })} />
              </details>
              {choice && <button type="button" className="study-link-button" aria-label={`Limpar resposta do item ${number}`}
                onClick={() => {
                  setAnswers({ ...answers, [number]: "" });
                  document.getElementById(`item-${number}-${scale.min}`)?.focus();
                }}>Limpar resposta</button>}
            </div>
          </fieldset>
        );
      })}
      <button type="button" className="study-button" onClick={() => changeStep(true)}>Revisar respostas</button>
    </section>
  );
}
