import type { StudyDraft } from "@/domain/study";
import PreviewDisclosure from "./preview-disclosure";
import styles from "./session.module.css";

export default function SystemPreview({ systemName, systemVersion, systemUrl }: Pick<StudyDraft, "systemName" | "systemVersion" | "systemUrl">) {
  const address = systemUrl ? URL.parse(systemUrl) : null;
  return (
    <header className={styles.systemPreview} aria-label="Sistema avaliado">
      <div className={styles.systemIdentity}>
        <span>Sistema avaliado · Versão {systemVersion}</span>
        <strong title={systemName}>{systemName}</strong>
      </div>
      {address && (address.protocol === "https:" || address.protocol === "http:") && (
        <a href={address.href} target="_blank" rel="noopener noreferrer" className={styles.systemLink}>
          <strong>Abrir em outra aba <span aria-hidden="true">↗</span></strong>
          <span title={address.host}>{address.host}</span>
        </a>
      )}
      {address?.protocol === "https:" && <PreviewDisclosure href={address.href} name={systemName} />}
    </header>
  );
}
