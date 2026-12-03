// Шаг 6: форма, кнопки и фильтры. Данные пока живут только в памяти.

// ===== Данные =====

let books = [
  { id: 1, title: "Мастер и Маргарита", author: "Михаил Булгаков", pages: 480, read: true },
  { id: 2, title: "Пикник на обочине", author: "Аркадий и Борис Стругацкие", pages: 224, read: false },
  { id: 3, title: "Грокаем алгоритмы", author: "Адитья Бхаргава", pages: 288, read: false },
];
let filter = "all";

// ===== Элементы страницы =====

const form = document.querySelector("#book-form");
const formError = document.querySelector("#form-error");
const list = document.querySelector("#book-list");
const stats = document.querySelector("#stats");
const empty = document.querySelector("#empty");
const filters = document.querySelector(".filters");

// ===== Вычисления и изменения данных (из шага 4) =====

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

function addBook(books, title, author, pages) {
  const book = { id: Date.now(), title, author, pages, read: false };
  return [...books, book];
}

function toggleBook(books, id) {
  return books.map((book) => (book.id === id ? { ...book, read: !book.read } : book));
}

function removeBook(books, id) {
  return books.filter((book) => book.id !== id);
}

// ===== Отрисовка =====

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
  const visible = getVisibleBooks(books, filter);

  list.replaceChildren(...visible.map(createBookItem));
  empty.hidden = visible.length > 0;
  stats.textContent = getStats(books);

  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
}

// ===== События =====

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
  books = addBook(books, title, author, pages);
  render();
  form.reset();
  form.elements.title.focus();
});

// Делегирование: один обработчик на весь список
list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.closest(".book").dataset.id);
  if (button.dataset.action === "toggle") books = toggleBook(books, id);
  if (button.dataset.action === "remove") books = removeBook(books, id);
  render();
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  filter = button.dataset.filter;
  render();
});

// ===== Первый запуск =====

render();
