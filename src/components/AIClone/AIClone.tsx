"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import styles from "./AIClone.module.scss";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const GREETING: Message = {
  role: "assistant",
  content:
    "Привет — я AI-клон. Спрашивай про стек (React, Node, MongoDB), про то, как работает разработчик, или про проекты.",
};

const SUGGESTIONS = [
  "Какой у тебя стек?",
  "Как ты используешь AI?",
  "Расскажи про SaaS-калькулятор",
];

export default function AIClone() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError("");
    const next: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) throw new Error(data.message || "AI недоступен.");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сети.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <>
      <button
        className={styles.fab}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Спросить моего AI-клона"
      >
        {open ? "✕" : "Спросить моего AI-клона"}
      </button>

      {open && (
        <div className={styles.panel} role="dialog" aria-label="Чат с AI-клоном">
          <div className={styles.header}>
            <span className={styles.avatar} aria-hidden="true">
              ◆
            </span>
            <div>
              <strong>AI-клон</strong>
              <span className={styles.sub}>обучен на профиле разработчика</span>
            </div>
          </div>

          <div className={styles.messages} ref={scrollRef}>
            {messages.map((m, i) => (
              <div
                key={i}
                className={`${styles.msg} ${
                  m.role === "user" ? styles.user : styles.assistant
                }`}
              >
                {m.content}
              </div>
            ))}

            {loading && (
              <div className={`${styles.msg} ${styles.assistant}`}>
                <span className={styles.typing}>
                  <i /> <i /> <i />
                </span>
              </div>
            )}

            {error && <div className={styles.error}>{error}</div>}
          </div>

          {messages.length <= 1 && (
            <div className={styles.suggestions}>
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}

          <form className={styles.inputRow} onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Спроси про стек…"
              disabled={loading}
              aria-label="Ваше сообщение"
            />
            <button type="submit" disabled={loading || !input.trim()}>
              ↑
            </button>
          </form>
        </div>
      )}
    </>
  );
}
