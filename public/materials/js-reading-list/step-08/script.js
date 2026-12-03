// Шаг 3: функции для работы с книгой

function getProgress(pagesRead, pages) {
  if (pages <= 0) return 0;
  return Math.round((pagesRead / pages) * 100);
}

function getStatus(progress) {
  if (progress >= 100) {
    return "Прочитано";
  } else if (progress > 0) {
    return "Читаю";
  }
  return "В планах";
}

function formatBook(title, author, pages) {
  return `«${title}», ${author} — ${pages} стр.`;
}

const isLongBook = (pages) => pages > 400;

function printPlan(pages, pagesPerDay = 50) {
  const days = Math.ceil(pages / pagesPerDay);
  for (let day = 1; day <= days; day++) {
    const from = (day - 1) * pagesPerDay + 1;
    const to = Math.min(day * pagesPerDay, pages);
    const finish = day === days ? " — финиш!" : "";
    console.log(`  день ${day}: стр. ${from}–${to}${finish}`);
  }
}

const pages = 224;
const progress = getProgress(56, pages);

console.log(formatBook("Пикник на обочине", "Аркадий и Борис Стругацкие", pages));
console.log(`Прогресс: ${progress}% — ${getStatus(progress)}`);
console.log("Длинная книга:", isLongBook(pages));
console.log("План чтения:");
printPlan(pages, 60);
