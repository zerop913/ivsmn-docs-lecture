// Шаг 2: описываем книгу переменными и считаем прогресс
const title = "Мастер и Маргарита";
const author = "Михаил Булгаков";
const pages = 480;
let pagesRead = 120;

// Читаем дальше: +60 страниц
pagesRead += 60;

const pagesLeft = pages - pagesRead;
const progress = Math.round((pagesRead / pages) * 100);
const isFinished = pagesRead >= pages;
const daysLeft = Math.ceil(pagesLeft / 25); // по 25 страниц в день

console.log(`«${title}», ${author}`);
console.log(`Прочитано ${pagesRead} из ${pages} стр. (${progress}%)`);
console.log(`Осталось: ${pagesLeft} стр., это примерно ${daysLeft} дн.`);
console.log("Книга дочитана:", isFinished);
