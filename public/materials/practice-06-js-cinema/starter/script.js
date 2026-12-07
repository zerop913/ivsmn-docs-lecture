// ===== Данные =====
// Зал: 6 рядов по 8 мест. Ряды 5 и 6 — VIP.
const ROWS = 6;
const SEATS_IN_ROW = 8;
const MAX_SELECTED = 5;

// taken — номера уже проданных мест в формате "ряд-место"
const sessions = [
  { id: 1, title: "Полёт над городом", time: "12:00", price: 300, taken: ["2-4", "2-5", "3-4", "3-5"] },
  { id: 2, title: "Тайна старого маяка", time: "16:30", price: 400, taken: ["1-1", "1-2", "4-3", "4-4", "4-5", "6-8"] },
  { id: 3, title: "Ночной экспресс", time: "21:00", price: 500, taken: ["5-4", "5-5", "6-4", "6-5", "3-1"] },
];

// ===== Ваш код ниже =====

// Этап 1
// Возвращает массив из 48 кресел: { id, row, number, vip, status }
function createSeats(taken) {}

// Возвращает цену одного кресла
function getSeatPrice(seat, basePrice) {}

// Возвращает сумму по выбранным креслам
function getTotal(seats, basePrice) {}

// Этап 2
// Перерисовывает страницу по данным
function render() {}
