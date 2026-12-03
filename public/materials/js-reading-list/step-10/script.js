// Шаг 5: выводим список книг на страницу

const books = [
  { id: 1, title: "Мастер и Маргарита", author: "Михаил Булгаков", pages: 480, read: true },
  { id: 2, title: "Пикник на обочине", author: "Аркадий и Борис Стругацкие", pages: 224, read: false },
  { id: 3, title: "Грокаем алгоритмы", author: "Адитья Бхаргава", pages: 288, read: false },
];

// Ссылки на элементы страницы
const list = document.querySelector("#book-list");
const stats = document.querySelector("#stats");
const empty = document.querySelector("#empty");

// Вычисления (из шага 4)
function getStats(books) {
  const done = books.filter((book) => book.read);
  const pagesRead = done.reduce((sum, book) => sum + book.pages, 0);
  return `Книг: ${books.length} · прочитано: ${done.length} · страниц прочитано: ${pagesRead}`;
}

// Одна книга → один элемент списка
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
  item.append(info);
  return item;
}

// Весь массив → содержимое страницы
function render() {
  list.replaceChildren(...books.map(createBookItem));
  empty.hidden = books.length > 0;
  stats.textContent = getStats(books);
}

render();
