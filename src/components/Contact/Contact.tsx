"use client";

import { useState, FormEvent } from "react";
import {
  validateContact,
  hasErrors,
  type ContactPayload,
  type FieldErrors,
} from "@/lib/validation";
import { PROFILE } from "@/data/content";
import styles from "./Contact.module.scss";

type Status = "idle" | "loading" | "success" | "error";

const EMPTY: ContactPayload = { name: "", phone: "", comment: "" };

export default function Contact() {
  const [form, setForm] = useState<ContactPayload>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMsg, setServerMsg] = useState<string>("");

  const update =
    (field: keyof ContactPayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      // Clear a field error as the user fixes it.
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerMsg("");

    const nextErrors = validateContact(form);
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      setStatus("error");
      setServerMsg("Пожалуйста, исправьте отмеченные поля.");
      return;
    }

    setErrors({});
    setStatus("loading");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        // Surface field errors from the server if present.
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message || "Что-то пошло не так. Попробуйте ещё раз.");
      }

      setStatus("success");
      setForm(EMPTY);
    } catch (err) {
      setStatus("error");
      setServerMsg(err instanceof Error ? err.message : "Ошибка сети.");
    }
  }

  const isLoading = status === "loading";

  return (
    <section className="section" id="contact">
      <div className="container">
        <div className={styles.wrap}>
          <div className={styles.intro}>
            <p className="eyebrow">// давайте обсудим</p>
            <h2 className="section-title">Есть идея? Давайте запустим.</h2>
            <p className={styles.lead}>
              Расскажите, что вы строите. Отвечаю быстро и говорю на языке
              результата, а не жаргона.
            </p>
            <div className={styles.direct}>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              <a href={PROFILE.telegram} target="_blank" rel="noreferrer">
                Telegram
              </a>
            </div>
          </div>

          {status === "success" ? (
            <div className={styles.success} role="status">
              <span className={styles.checkmark} aria-hidden="true">
                ✓
              </span>
              <h3>Сообщение отправлено.</h3>
              <p>
                Спасибо — я всё получил. Свяжусь с вами по телефону в течение
                дня.
              </p>
              <button
                type="button"
                className={styles.reset}
                onClick={() => setStatus("idle")}
              >
                Отправить ещё одно
              </button>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <Field
                id="name"
                label="Имя"
                value={form.name}
                onChange={update("name")}
                error={errors.name}
                disabled={isLoading}
                placeholder="Иван Иванов"
                autoComplete="name"
              />
              <Field
                id="phone"
                label="Телефон"
                type="tel"
                value={form.phone}
                onChange={update("phone")}
                error={errors.phone}
                disabled={isLoading}
                placeholder="+7 999 123 45 67"
                autoComplete="tel"
              />
              <div className={styles.field}>
                <label htmlFor="comment" className={styles.label}>
                  Комментарий
                </label>
                <textarea
                  id="comment"
                  className={`${styles.input} ${styles.textarea} ${
                    errors.comment ? styles.invalid : ""
                  }`}
                  value={form.comment}
                  onChange={update("comment")}
                  disabled={isLoading}
                  placeholder="Что хотите построить?"
                  rows={4}
                  aria-invalid={!!errors.comment}
                  aria-describedby={errors.comment ? "comment-err" : undefined}
                />
                {errors.comment && (
                  <span id="comment-err" className={styles.errorText}>
                    {errors.comment}
                  </span>
                )}
              </div>

              {status === "error" && serverMsg && (
                <p className={styles.formError} role="alert">
                  {serverMsg}
                </p>
              )}

              <button
                type="submit"
                className={styles.submit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className={styles.spinner} aria-hidden="true" />
                    Отправляю…
                  </>
                ) : (
                  "Отправить сообщение"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  disabled?: boolean;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  disabled,
  type = "text",
  placeholder,
  autoComplete,
}: FieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        className={`${styles.input} ${error ? styles.invalid : ""}`}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
      />
      {error && (
        <span id={`${id}-err`} className={styles.errorText}>
          {error}
        </span>
      )}
    </div>
  );
}
