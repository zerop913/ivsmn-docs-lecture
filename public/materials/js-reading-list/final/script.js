// ===== 1. Данные и состояние =====
// Состояние — всё, что приложение «помнит». Интерфейс всегда рисуется из него.

const STORAGE_KEY = "reading-list:v1";

const defaultBooks = [
  { id: 1, title: "Мастер и Маргарита", author: "Михаил Булгаков", pages: 480, read: true },
  { id: 2, title: "Пикник на обочине", author: "Аркадий и Борис Стругацкие", pages: 224, read: false },
  { id: 3, title: "Грокаем алгоритмы", author: "Адитья Бхаргава", pages: 288, read: false },
];

let state = loadState();

// ===== 2. Ссылки на элементы страницы =====

const form = document.querySelector("#book-form");
const formError = document.querySelector("#form-error");
const list = document.querySelector("#book-list");
const stats = document.querySelector("#stats");
const empty = document.querySelector("#empty");
const filters = document.querySelector(".filters");

// ===== 3. Хранение в localStorage =====

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    return { books: defaultBooks, filter: "all" };
  }
  try {
    const data = JSON.parse(saved);
    if (!Array.isArray(data.books)) throw new Error("Нет массива books");
    return { books: data.books, filter: data.filter ?? "all" };
  } catch (error) {
    console.warn("Сохранённые данные повреждены, начинаем заново:", error.message);
    return { books: defaultBooks, filter: "all" };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ===== 4. Вычисления (чистые функции) =====

function getVisibleBooks(books, filter) {
  if (filter === "reading") return books.filter((book) => !book.read);
  if (filter === "done") return books.filter((book) => book.read);
  return books;
}

function getStats(books) {
  const done = books.filter((book) => book.read);
  const pagesRead = done.reduce((sum, book) => sum + book.pages, 0);
  return `Книг: ${books.length} · прочитано: ${done.length} · страниц прочитано: ${pagesRead}`;
}

// ===== 5. Отрисовка: состояние → DOM =====

function createBookItem(book) {
  const item = document.createElement("li");
  item.className = "book";
  item.dataset.id = book.id;
  item.classList.toggle("is-read", book.read);

  const info = document.createElement("div");
  info.className = "book-info";

  const title = document.createElement("p");
  title.className = "book-title";
  title.textContent = book.title;

  const meta = document.createElement("p");
  meta.className = "book-meta";
  meta.textContent = `${book.author}, ${book.pages} стр.`;

  info.append(title, meta);

  const actions = document.createElement("div");
  actions.className = "book-actions";

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.dataset.action = "toggle";
  toggle.textContent = "Прочитано";
  toggle.setAttribute("aria-pressed", String(book.read));

  const remove = document.createElement("button");
  remove.type = "button";
  remove.dataset.action = "remove";
  remove.textContent = "Удалить";
  remove.setAttribute("aria-label", `Удалить «${book.title}»`);

  actions.append(toggle, remove);
  item.append(info, actions);
  return item;
}

function render() {
  const visible = getVisibleBooks(state.books, state.filter);

  list.replaceChildren(...visible.map(createBookItem));
  empty.hidden = visible.length > 0;
  stats.textContent = getStats(state.books);

  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === state.filter));
  }
}

// ===== 6. Изменения состояния =====
// Каждое действие: изменить state → сохранить → перерисовать.

function update(changes) {
  state = { ...state, ...changes };
  saveState();
  render();
}

function addBook(title, author, pages) {
  const book = { id: Date.now(), title, author, pages, read: false };
  update({ books: [...state.books, book] });
}

function toggleBook(id) {
  update({
    books: state.books.map((book) => (book.id === id ? { ...book, read: !book.read } : book)),
  });
}

function removeBook(id) {
  update({ books: state.books.filter((book) => book.id !== id) });
}

// ===== 7. События =====

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const title = data.get("title").trim();
  const author = data.get("author").trim();
  const pages = Number(data.get("pages"));

  if (title === "" || author === "") {
    formError.textContent = "Заполните название и автора.";
    return;
  }
  if (!Number.isInteger(pages) || pages <= 0) {
    formError.textContent = "Число страниц должно быть целым и больше нуля.";
    form.elements.pages.setAttribute("aria-invalid", "true");
    form.elements.pages.focus();
    return;
  }

  formError.textContent = "";
  form.elements.pages.removeAttribute("aria-invalid");
  addBook(title, author, pages);
  form.reset();
  form.elements.title.focus();
});

// Делегирование: один обработчик на весь список вместо обработчика на каждую кнопку.
list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.closest(".book").dataset.id);
  if (button.dataset.action === "toggle") toggleBook(id);
  if (button.dataset.action === "remove") removeBook(id);
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  update({ filter: button.dataset.filter });
});

// ===== 8. Первый запуск =====

render();
