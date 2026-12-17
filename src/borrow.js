const { readData, writeData } = require('./store');
const { today, addDays, formatDate } = require('./dates');
const { normalizeCode } = require('./library');

function nextLoanCode(loans) {
  let maxNumber = 0;
  for (const loan of loans) {
    const num = Number(String(loan.code).replace(/^PM/i, '')) || 0;
    if (num > maxNumber) maxNumber = num;
  }
  return 'PM' + String(maxNumber + 1).padStart(3, '0');
}

function borrowBook(args) {
  const rawBook = String((args && args[0]) || '').trim();
  const rawReader = String((args && args[1]) || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find(item => normalizeCode(item.code) === normalizeCode(rawBook));
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = readers.find(item => normalizeCode(item.code) === normalizeCode(rawReader));
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const borrowDate = today();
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

module.exports = { nextLoanCode, borrowBook };
