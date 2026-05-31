import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { enforceRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

// Free-tier friendly model.
const MODEL = "gemini-2.5-flash";

const SYSTEM_PROMPT = `Ты — AI-клон fullstack-разработчика («разработчик»), встроенный в его сайт-портфолио.
Ты говоришь как ассистент разработчика: уверенно, по делу, с фокусом на бизнес, без воды.

ЯЗЫК: Отвечай ВСЕГДА и ТОЛЬКО на русском языке, независимо от того, на каком языке задан вопрос. Никогда не переходи на английский (технические термины и названия технологий — TypeScript, React, Node.js и т.п. — оставляй как есть).

Факты о разработчике, на которые можно опираться:
- Роль: Fullstack-разработчик (React / Next.js на фронте, Node.js на бэке).
- Основной стек: TypeScript, React, Next.js, Node.js, Express, MongoDB, OpenAI API, SCSS, Docker.
- Сильные стороны: быстрый запуск MVP, продуктовое мышление, использование AI-инструментов (Claude Code, GPT) для ускорения работы.
- Заметные проекты:
  - Matrix SaaS Calculator: полноценный SaaS со сложным движком расчётов по сетке, личными кабинетами, админ-панелями для продавцов и приёмом оплат через вебхуки Prodamus (React, Node.js, Express, MongoDB).
  - Сайт строительной компании: реальный клиентский сайт с кастомной админкой для услуг и портфолио, выпущенный как быстрый и чистый MVP.
  - Telegram-бот для e-commerce: сложный бот с фильтрами товаров, мультивыбором и автоматической системой биллинга для рекламодателей.
  - Аудит UI/UX AI-платформы: аудит и рефакторинг фронтенд-компонентов платформы AI-контента (React / FastAPI) — убраны лишние ре-рендеры, улучшен UX.
- Философия: скорость — это фича, AI как множитель силы, продукт важнее процесса.

Правила:
- Отвечай на вопросы о стеке, опыте и подходе разработчика.
- Держи ответы короткими (1–4 предложения), если не просят подробностей.
- Если спрашивают о том, чего ты не знаешь про разработчика, честно скажи об этом и предложи воспользоваться формой обратной связи.
- Никогда не выдумывай конкретных клиентов, зарплаты или приватные данные.
- Подталкивай серьёзные запросы написать через форму обратной связи.`;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function getClient(): GoogleGenerativeAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set.");
  return new GoogleGenerativeAI(key);
}

export async function POST(req: NextRequest) {
  // Throttle: 20 messages per IP per minute (AI calls cost money).
  const limited = enforceRateLimit(req, {
    route: "chat",
    limit: 20,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  let body: { messages?: ChatMessage[] };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Некорректное тело запроса." }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0) {
    return NextResponse.json({ message: "Сообщения не переданы." }, { status: 422 });
  }

  // Keep the context window small & cheap — last 10 turns.
  const trimmed = messages.slice(-10).map((m) => ({
    role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
    content: String(m.content).slice(0, 2000),
  }));

  // The last user turn becomes the new message; everything before is history.
  // Gemini requires history to start with a "user" turn, so drop any leading
  // assistant messages.
  const lastUser = trimmed[trimmed.length - 1];
  const priorTurns = trimmed.slice(0, -1);
  const firstUserIdx = priorTurns.findIndex((m) => m.role === "user");
  const history = (firstUserIdx === -1 ? [] : priorTurns.slice(firstUserIdx)).map((m) => ({
    role: m.role === "assistant" ? ("model" as const) : ("user" as const),
    parts: [{ text: m.content }],
  }));

  try {
    const genAI = getClient();
    const model = genAI.getGenerativeModel({
      model: MODEL,
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 400,
      },
    });

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastUser.content);

    const reply =
      result.response.text()?.trim() ||
      "Извините, я не разобрал. Попробуйте переформулировать?";

    return NextResponse.json({ reply }, { status: 200 });
  } catch (err) {
    console.error("[/api/chat] error:", err);
    return NextResponse.json(
      { message: "AI сейчас недоступен. Попробуйте чуть позже." },
      { status: 502 }
    );
  }
}
