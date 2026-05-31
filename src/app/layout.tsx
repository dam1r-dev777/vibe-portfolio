import type { Metadata } from "next";
import "./globals.scss";

export const metadata: Metadata = {
  title: "Vibe Coder — Fullstack-разработчик (React / Node.js)",
  description:
    "Fullstack-разработчик, который быстро запускает MVP на React, Node.js и AI-инструментах. Продуктовое мышление, ноль корпоративной мишуры.",
  openGraph: {
    title: "Vibe Coder — Fullstack-разработчик",
    description: "Быстрые MVP на React, Node.js и AI. Продуктовое мышление.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
