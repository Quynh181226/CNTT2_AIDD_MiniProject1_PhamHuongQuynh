// Lệnh borrow: tạo phiếu mượn mới và kiểm tra đủ 6 quy định hợp đồng.
const { readData, writeData } = require('./store');
const { today, addDays, formatDate } = require('./dates');
const { normalizeCode, availableCopies } = require('./helpers');

function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, loan) => {
    const num = Number(String(loan.code || '').replace(/^PM/i, '')) || 0;
    return num > max ? num : max;
  }, 0);
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function validateBorrowRules(book, reader, loans, currentDate) {
  const readerActive = loans.filter(loan => loan.reader === reader.code && loan.return_date === null);
  if (readerActive.some(loan => loan.due_date < currentDate)) {
    return `${reader.code} có sách quá hạn, cần trả trước khi mượn`;
  }
  if (readerActive.length >= 3) {
    return `${reader.code} đang mượn 3 cuốn, không mượn thêm được`;
  }
  if (availableCopies(book, loans) <= 0) {
    return `Sách ${book.code} đã hết bản`;
  }
  return null;
}

function handleBorrow(args) {
  const rawBook = String(args[0] || '').trim();
  const rawReader = String(args[1] || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find(b => b.code === normalizeCode(rawBook));
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = readers.find(r => r.code === normalizeCode(rawReader));
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const borrowDate = today();
  const ruleError = validateBorrowRules(book, reader, loans, borrowDate);
  if (ruleError) {
    return { code: 1, errors: [ruleError] };
  }

  const dueDate = addDays(borrowDate, 14);
  const code = nextLoanCode(loans);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: borrowDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

module.exports = { nextLoanCode, validateBorrowRules, handleBorrow };
