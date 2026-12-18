// Lệnh overdue: liệt kê phiếu quá hạn chưa trả, sắp theo hạn sớm trước rồi theo mã phiếu.
const { readData } = require('./store');
const { today, daysBetween, formatDate } = require('./dates');

function handleOverdue() {
  const currentDate = today();
  const loans = readData('loans');
  const overdue = loans
    .filter(loan => loan.return_date === null && loan.due_date < currentDate)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (!overdue.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  return {
    code: 0,
    lines: overdue.map(loan =>
      `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, currentDate)} ngày`
    ),
  };
}

module.exports = { handleOverdue };
