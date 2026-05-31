import { PROFILE, STACK, EXPERIENCE } from "@/data/content";
import styles from "./Hero.module.scss";

export default function Hero() {
  return (
    <header className={styles.hero}>
      <div className="container">
        <p className={styles.status}>
          <span className={styles.dot} aria-hidden="true" />
          Открыт для новых проектов
        </p>

        <h1 className={styles.title}>{PROFILE.tagline}</h1>
        <p className={styles.role}>{PROFILE.role}</p>
        <p className={styles.intro}>{PROFILE.intro}</p>

        <div className={styles.actions}>
          <a href="#contact" className={styles.primary}>
            Начать проект
          </a>
          <a href="#projects" className={styles.secondary}>
            Смотреть работы
          </a>
        </div>

        <div className={styles.stats}>
          {EXPERIENCE.map((s) => (
            <div key={s.label} className={styles.stat}>
              <span className={styles.statValue}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        <ul className={styles.stack} aria-label="Технологический стек">
          {STACK.map((t) => (
            <li key={t} className={styles.chip}>
              {t}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
