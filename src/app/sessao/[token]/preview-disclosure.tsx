"use client";

import { useId, useState } from "react";
import styles from "./session.module.css";

export default function PreviewDisclosure({ href, name }: { href: string; name: string }) {
  const [expanded, setExpanded] = useState(false);
  const previewId = useId();
  return (
    <div className={styles.previewDisclosure}>
      <button type="button" aria-expanded={expanded} aria-controls={previewId} onClick={() => setExpanded(!expanded)}>
        {expanded ? "Fechar prévia" : "Visualizar prévia"}
      </button>
      <div id={previewId} hidden={!expanded}>
        {expanded && <>
          <p>Se o site bloquear a prévia, use “Abrir em outra aba”.</p>
          <iframe src={href} title={`Prévia de ${name}`} sandbox="allow-scripts" referrerPolicy="no-referrer" />
        </>}
      </div>
    </div>
  );
}
