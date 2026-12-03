// Шаг 4: список книг — массив объектов

let books = [
  { id: 1, title: "Мастер и Маргарита", author: "Михаил Булгаков", pages: 480, read: true },
  { id: 2, title: "Пикник на обочине", author: "Аркадий и Борис Стругацкие", pages: 224, read: false },
  { id: 3, title: "Грокаем алгоритмы", author: "Адитья Бхаргава", pages: 288, read: false },
];

// Отобрать книги по фильтру: "all", "reading" или "done"
function getVisibleBooks(books, filter) {
  if (filter === "reading") return books.filter((book) => !book.read);
  if (filter === "done") return books.filter((book) => book.read);
  return books;
}

// Строка статистики
function getStats(books) {
  const done = books.filter((book) => book.read);
  const pagesRead = done.reduce((sum, book) => sum + book.pages, 0);
  return `Книг: ${books.length} · прочитано: ${done.length} · страниц прочитано: ${pagesRead}`;
}

// Новые массивы вместо изменения старого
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

function getTitles(books) {
  return books.map((book) => book.title).toSorted((a, b) => a.localeCompare(b));
}

function getLongest(books) {
  return books.reduce((longest, book) => (book.pages > longest.pages ? book : longest));
}

// Пробуем
books = addBook(books, "Дюна", "Фрэнк Герберт", 704);
books = toggleBook(books, 2);
books = removeBook(books, 3);

console.log(getStats(books));
console.log("По алфавиту:", getTitles(books).join(", "));
console.log("Самая длинная:", getLongest(books).title);
for (const book of getVisibleBooks(books, "done")) {
  console.log(`✓ ${book.title}`);
}
