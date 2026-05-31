// Shared validation used by both the form and the API route.

export interface ContactPayload {
  name: string;
  phone: string;
  comment: string;
}

export type FieldErrors = Partial<Record<keyof ContactPayload, string>>;

// Allows +, spaces, dashes, parens; 7–15 digits.
const PHONE_RE = /^[+]?[\d\s()-]{7,20}$/;

export function validateContact(data: Partial<ContactPayload>): FieldErrors {
  const errors: FieldErrors = {};

  const name = (data.name ?? "").trim();
  const phone = (data.phone ?? "").trim();
  const comment = (data.comment ?? "").trim();

  if (name.length < 2) errors.name = "Имя должно содержать минимум 2 символа.";
  if (name.length > 80) errors.name = "Слишком длинное имя.";

  if (!PHONE_RE.test(phone)) errors.phone = "Введите корректный номер телефона.";

  if (comment.length < 5) errors.comment = "Расскажите чуть подробнее (минимум 5 символов).";
  if (comment.length > 2000) errors.comment = "Слишком длинный комментарий.";

  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
