import { NextRequest, NextResponse } from "next/server";
import { validateContact, hasErrors, type ContactPayload } from "@/lib/validation";
import { sendContactEmails } from "@/lib/email";
import { enforceRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  // Throttle: 5 submissions per IP per 10 minutes.
  const limited = enforceRateLimit(req, {
    route: "contact",
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });
  if (limited) return limited;

  let body: Partial<ContactPayload>;

  // 1) Parse — guard against malformed JSON.
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Некорректное тело запроса." },
      { status: 400 }
    );
  }

  // 2) Validate server-side (never trust the client).
  const errors = validateContact(body);
  if (hasErrors(errors)) {
    return NextResponse.json(
      { message: "Проверка не пройдена.", errors },
      { status: 422 }
    );
  }

  const payload: ContactPayload = {
    name: body.name!.trim(),
    phone: body.phone!.trim(),
    comment: body.comment!.trim(),
  };

  // 3) Send emails — surface infra failures as 502.
  try {
    await sendContactEmails(payload);
    return NextResponse.json({ message: "Сообщение отправлено." }, { status: 200 });
  } catch (err) {
    console.error("[/api/contact] email error:", err);
    return NextResponse.json(
      { message: "Сейчас не удалось отправить сообщение. Попробуйте ещё раз." },
      { status: 502 }
    );
  }
}

// Reject other verbs cleanly.
export async function GET() {
  return NextResponse.json({ message: "Метод не поддерживается." }, { status: 405 });
}
