import { APPROACH } from "@/data/content";
import styles from "./Approach.module.scss";

export default function Approach() {
  return (
    <section className="section" id="approach">
      <div className="container">
        <p className="eyebrow">// как я работаю</p>
        <h2 className="section-title">Меньше процессов. Больше запусков.</h2>

        <div className={styles.grid}>
          {APPROACH.map((item, i) => (
            <article key={item.title} className={styles.card}>
              <span className={styles.index}>0{i + 1}</span>
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.cardBody}>{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
