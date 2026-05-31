import { PROJECTS } from "@/data/content";
import styles from "./Projects.module.scss";

export default function Projects() {
  return (
    <section className="section" id="projects">
      <div className="container">
        <p className="eyebrow">// избранные работы</p>
        <h2 className="section-title">То, что я построил и что приносит ценность.</h2>

        <div className={styles.grid}>
          {PROJECTS.map((p) => (
            <article key={p.name} className={styles.card}>
              <span className={styles.tag}>{p.tag}</span>
              <h3 className={styles.name}>{p.name}</h3>
              <p className={styles.body}>{p.body}</p>
              <ul className={styles.stack}>
                {p.stack.map((s) => (
                  <li key={s} className={styles.chip}>
                    {s}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
