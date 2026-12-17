const { readData } = require('./store');
const { today, daysBetween, formatDate } = require('./dates');

function listOverdue() {
  const loans = readData('loans');
  const currentDate = today();

  const overdueLoans = loans
    .filter(loan => loan.return_date === null && loan.due_date < currentDate)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (!overdueLoans.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  return {
    code: 0,
    lines: overdueLoans.map(loan => {
      const lateDays = daysBetween(loan.due_date, currentDate);
      return `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${lateDays} ngày`;
    }),
  };
}

module.exports = { listOverdue };
