import { SCALES } from "../domain/pssuq.ts";
import styles from "./item-map.module.css";

const groups = [
  { label: "Utilidade do sistema", items: SCALES.sysUse, range: "1–6", color: styles.utility },
  { label: "Qualidade da informação", items: SCALES.infoQual, range: "7–12", color: styles.information },
  { label: "Qualidade da interface", items: SCALES.intQual, range: "13–15", color: styles.interface },
  { label: "Satisfação geral", items: [16], range: "16", color: styles.satisfaction },
];

export default function ItemMap() {
  return (
    <div className={styles.board}>
      <figure className={styles.sheet}>
        <figcaption className={styles.title}>Mapa dos 16 itens</figcaption>
        <div className={styles.contents}>
          <div className={styles.matrix} aria-hidden="true">
            {groups.flatMap(({ items, color }) =>
              items.map((item) => <span key={item} className={color}>{item}</span>)
            )}
          </div>
          <dl className={styles.legend}>
            {groups.map(({ label, range, color }) => (
              <div className={styles.entry} key={label}>
                <dt>
                  <span aria-hidden="true" className={color} />
                  {range}
                </dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className={styles.note}>Os 16 itens compõem o escore geral.</p>
      </figure>
    </div>
  );
}
