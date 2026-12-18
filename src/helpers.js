// Hàm dùng chung cho chuẩn hóa mã và tính số bản còn của sách.

function normalizeCode(raw) {
  return String(raw || '').trim().toUpperCase();
}

function availableCopies(book, loans) {
  const active = loans.filter(loan => loan.book === book.code && loan.return_date === null).length;
  return book.copies - active;
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

module.exports = { normalizeCode, availableCopies, formatBookLine };
