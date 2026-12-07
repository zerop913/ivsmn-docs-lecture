import type { ReactNode } from "react";

/**
 * Единый источник структуры дисциплин. Из него строятся боковое меню (_meta.tsx)
 * и оглавление на странице дисциплины (CourseMap).
 * Порядок пунктов — порядок прохождения: практика идёт сразу после своей лекции.
 */

export type IconName = "web" | "html" | "css" | "js" | "java" | "list" | "box" | "exam" | "practice";

export type CourseItem = {
  slug: string;
  kind: "lecture" | "practice" | "exam";
  /** Полный заголовок, как в меню и в оглавлении */
  title: string;
};

export type CourseSection = {
  id: string;
  title: string;
  icon: IconName;
  items: CourseItem[];
};

export type CourseId = "web" | "programmer" | "java";

const lecture = (slug: string, number: string, title: string): CourseItem => ({
  slug,
  kind: "lecture",
  title: `Лекция ${number}. ${title}`,
});
const practice = (slug: string, number: string, title: string): CourseItem => ({
  slug,
  kind: "practice",
  title: `Практика ${number}. ${title}`,
});

const webSections: CourseSection[] = [
  {
    id: "web",
    title: "Основы веба",
    icon: "web",
    items: [lecture("lecture-01", "01", "Как работает Web")],
  },
  {
    id: "html",
    title: "HTML",
    icon: "html",
    items: [
      lecture("lecture-02-html", "02", "Структура документа и семантика"),
      practice("practice-01-html-student", "1", "Семантический многостраничный сайт"),
    ],
  },
  {
    id: "css",
    title: "CSS",
    icon: "css",
    items: [
      lecture("lecture-03-css", "03", "Правила, каскад и первый адаптивный интерфейс"),
      practice("practice-02-css-student", "2", "Оформление многостраничного сайта"),
      lecture("lecture-04-layout", "04", "Flexbox, Grid и позиционирование"),
      practice("practice-03-css-detective", "3", "Восстановление сайта «Двор»"),
      lecture("lecture-05-css", "05", "Адаптивность, состояния и анимация"),
      practice("practice-04-css-final", "4", "Адаптивная страница события"),
    ],
  },
];

const jsSection: CourseSection = {
  id: "js",
  title: "JavaScript",
  icon: "js",
  items: [
    lecture("lecture-06-js-intro", "06", "Введение в JavaScript и подключение скриптов"),
    practice("practice-05-js-intro", "5", "Первый скрипт: подключение, консоль и ошибки"),
    lecture("lecture-07-js-basics", "07", "Переменные, типы данных и операторы"),
    lecture("lecture-08-js-logic-functions", "08", "Условия, циклы и функции"),
    lecture("lecture-09-js-arrays-objects", "09", "Массивы и объекты"),
    lecture("lecture-10-js-dom", "10", "Работа с DOM"),
    lecture("lecture-11-js-events-forms", "11", "События, формы и пользовательский ввод"),
    practice("practice-06-js-cinema", "6", "Касса кинотеатра"),
    lecture("lecture-12-js-state-storage", "12", "Состояние приложения и localStorage"),
  ],
};

const javaSections: CourseSection[] = [
  {
    id: "basics",
    title: "Основы Java",
    icon: "java",
    items: [
      { slug: "lecture-data-flow", kind: "lecture", title: "Лекция. Как программа работает с данными" },
      { slug: "lecture-methods-objects", kind: "lecture", title: "Лекция. Методы, классы и объекты" },
      { slug: "practice-04", kind: "practice", title: "Практика 4. Разбираемся в Java" },
    ],
  },
  {
    id: "collections",
    title: "Коллекции и ошибки",
    icon: "list",
    items: [
      { slug: "lecture-collections", kind: "lecture", title: "Лекция. Коллекции: списки объектов и работа с ними" },
      { slug: "practice-05", kind: "practice", title: "Практика 5. Коллекции: список задач и аналитика продаж" },
      { slug: "lecture-classes-errors", kind: "lecture", title: "Лекция. Как взаимодействуют классы и как обрабатывать ошибки" },
      { slug: "practice-06", kind: "practice", title: "Практика 6. Библиотека: классы, интерфейсы и исключения" },
    ],
  },
  {
    id: "oop",
    title: "ООП и проектирование",
    icon: "box",
    items: [
      { slug: "lecture-syntax", kind: "lecture", title: "Лекция. Типы, операторы и строки: синтаксис Java подробнее" },
      { slug: "lecture-inheritance", kind: "lecture", title: "Лекция. Наследование, полиморфизм и абстрактные классы" },
      { slug: "lecture-objects", kind: "lecture", title: "Лекция. Объекты изнутри: память, static, Object, enum и record" },
      { slug: "lecture-design", kind: "lecture", title: "Лекция. Проектирование классов: связи и принципы SOLID" },
      { slug: "lecture-generics-streams", kind: "lecture", title: "Лекция. Обобщения, лямбды, сортировка и Stream API" },
      { slug: "practice-07", kind: "practice", title: "Практика 7. Пункт проката: итоговый проект" },
    ],
  },
  {
    id: "exam",
    title: "Экзамен",
    icon: "exam",
    items: [{ slug: "exam-questions", kind: "exam", title: "Вопросы к экзамену" }],
  },
];

export const courses: Record<CourseId, CourseSection[]> = {
  /** Веб-разработчик → «Проектирование и разработка интерфейсов» */
  web: [...webSections, jsSection],
  /** Программист: те же материалы (страницы подключаются из веб-разработчика) */
  programmer: [...webSections, jsSection],
  /** Основы программирования на Java */
  java: javaSections,
};

/* Контурные иконки 24×24 в духе Lucide (ISC). Цвет — currentColor. */
const iconPaths: Record<IconName, ReactNode> = {
  // глобус
  web: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </>
  ),
  // файл с кодом
  html: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="m10 13-2 2 2 2" />
      <path d="m14 17 2-2-2-2" />
    </>
  ),
  // палитра
  css: (
    <>
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </>
  ),
  // курсор с кликом
  js: (
    <>
      <path d="m9 9 5 12 1.8-5.2L21 14Z" />
      <path d="M7.2 2.2 8 5.1" />
      <path d="m5.1 8-2.9-.8" />
      <path d="M14 4.1 12 6" />
      <path d="m6 12-1.9 2" />
    </>
  ),
  // чашка кофе
  java: (
    <>
      <path d="M10 2v2" />
      <path d="M14 2v2" />
      <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
      <path d="M6 2v2" />
    </>
  ),
  // список
  list: (
    <>
      <path d="M3 5h.01" />
      <path d="M3 12h.01" />
      <path d="M3 19h.01" />
      <path d="M8 5h13" />
      <path d="M8 12h13" />
      <path d="M8 19h13" />
    </>
  ),
  // коробка — объекты
  box: (
    <>
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </>
  ),
  // академическая шапка
  exam: (
    <>
      <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
      <path d="M22 10v6" />
      <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
    </>
  ),
  // карандаш — практическая работа
  practice: (
    <>
      <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
      <path d="m15 5 4 4" />
    </>
  ),
};

export function CourseIcon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="course-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {iconPaths[name]}
    </svg>
  );
}

function SectionTitle({ section }: { section: CourseSection }) {
  return (
    <span className="nav-section">
      <CourseIcon name={section.icon} size={16} />
      {section.title}
    </span>
  );
}

function PracticeTitle({ item }: { item: CourseItem }) {
  return (
    <span className="nav-practice">
      <CourseIcon name="practice" size={13} />
      <span>{item.title}</span>
    </span>
  );
}

type MetaEntry =
  | { type: "separator"; title: ReactNode }
  | { title: ReactNode; theme?: Record<string, unknown> };

/** Содержимое _meta для дисциплины. */
export function buildCourseMeta(courseId: CourseId) {
  const meta: Record<string, MetaEntry> = {
    index: { title: "Все материалы", theme: { breadcrumb: false, toc: false } },
  };
  for (const section of courses[courseId]) {
    meta[`--- ${section.id}`] = { type: "separator", title: <SectionTitle section={section} /> };
    for (const item of section.items) {
      meta[item.slug] = {
        title: item.kind === "practice" ? <PracticeTitle item={item} /> : item.title,
        theme: { breadcrumb: false },
      };
    }
  }
  return meta;
}
