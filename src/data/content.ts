// Single source of truth for copy. Edit here, the UI follows.

export const PROFILE = {
  name: "Дамир Бурбыга",
  role: "Fullstack-разработчик · React / Node.js",
  tagline: "Запускаю MVP, которые приносят деньги — быстро.",
  intro:
    "Fullstack-разработчик с продуктовым мышлением. Превращаю сырые идеи в работающие продукты за дни, а не за кварталы. React на фронте, Node на бэке, AI везде, где он реально окупается.",
  email: "fotbolfree1123@gmail.com",
  telegram: "https://t.me/damn0o01",
  github: "https://github.com/yourhandle",
};

export const STACK = [
  "TypeScript",
  "React / Next.js",
  "Node.js",
  "Express",
  "MongoDB",
  "OpenAI API",
  "SCSS",
  "Docker",
];

export const EXPERIENCE = [
  { value: "5+", label: "лет создаю продукты" },
  { value: "30+", label: "запущенных MVP" },
  { value: "<2 нед.", label: "от идеи до запуска — обычно" },
];

export const APPROACH = [
  {
    title: "Скорость — это фича",
    body: "Безжалостно режу скоуп и выкатываю минимальное, что доказывает ценность. Итерации на реальных пользователях, а не на воображаемых требованиях.",
  },
  {
    title: "AI как множитель силы",
    body: "Использую AI, чтобы накидывать каркас, рефакторить и снимать блокеры — Claude Code для рутины, GPT для текстов и крайних случаев. А потом читаю каждую строку и отвечаю за результат.",
  },
  {
    title: "Продукт важнее процесса",
    body: "Никаких ритуалов ради ритуалов. Меня волнует бизнес-результат: конверсия, удержание, выручка. Код служит этому, а не наоборот.",
  },
];

export const PROJECTS = [
  {
    name: "Matrix SaaS Calculator",
    tag: "SaaS · Fullstack",
    body: "Полноценный SaaS вокруг сложного движка расчётов по сетке: личные кабинеты пользователей, админ-панели для продавцов и приём оплат через вебхуки Prodamus.",
    stack: ["React", "Node.js", "Express", "MongoDB"],
  },
  {
    name: "Сайт строительной компании",
    tag: "Клиент · MVP",
    body: "Реальный клиентский проект с кастомной админкой для управления услугами и портфолио. Фокус — быстрый запуск MVP и чистый интерфейс.",
    stack: ["React", "Node.js", "Админ-панель"],
  },
  {
    name: "Telegram-бот для e-commerce",
    tag: "Автоматизация · Node.js",
    body: "Сложный Telegram-бот с фильтрами товаров, мультивыбором и автоматической системой биллинга для рекламодателей.",
    stack: ["Node.js", "Telegram Bot API", "MongoDB"],
  },
  {
    name: "Аудит UI/UX AI-платформы",
    tag: "AI · Frontend",
    body: "Провёл аудит и рефакторинг фронтенд-компонентов платформы генерации AI-контента (React / FastAPI): убрал лишние ре-рендеры и улучшил UX.",
    stack: ["React", "FastAPI", "Производительность"],
  },
];
