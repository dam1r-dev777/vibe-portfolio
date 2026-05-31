import { Resend } from "resend";
import type { ContactPayload } from "./validation";

// Instantiate lazily so the app can build without the key present.
function getClient(): Resend {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set.");
  return new Resend(key);
}

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function ownerHtml(data: ContactPayload): string {
  return `
    <h2>Новая заявка с вашего портфолио</h2>
    <table style="border-collapse:collapse;font-family:sans-serif">
      <tr><td style="padding:4px 12px 4px 0"><b>Имя</b></td><td>${escapeHtml(data.name)}</td></tr>
      <tr><td style="padding:4px 12px 4px 0"><b>Телефон</b></td><td>${escapeHtml(data.phone)}</td></tr>
    </table>
    <p style="font-family:sans-serif"><b>Комментарий</b></p>
    <p style="font-family:sans-serif;white-space:pre-wrap">${escapeHtml(data.comment)}</p>
  `;
}

/**
 * Sends a single notification email to the site owner. The user does NOT
 * receive a confirmation copy — Resend's sandbox only allows sending to the
 * verified owner address. Throws if the send fails so the route can return 502.
 */
export async function sendContactEmails(data: ContactPayload): Promise<void> {
  const resend = getClient();
  const from = process.env.EMAIL_FROM;
  const owner = process.env.EMAIL_OWNER;

  if (!from || !owner) {
    throw new Error("EMAIL_FROM or EMAIL_OWNER is not set.");
  }

  // Notify the owner only.
  const ownerRes = await resend.emails.send({
    from,
    to: owner,
    subject: `Новая заявка: ${data.name}`,
    html: ownerHtml(data),
  });
  if (ownerRes.error) {
    throw new Error(`Owner email failed: ${ownerRes.error.message}`);
  }
}
