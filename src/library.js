const { readData } = require('./store');

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase();
}

function availableCopies(book, loans) {
  const borrowed = loans.filter(loan => loan.book === book.code && loan.return_date === null).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  const available = availableCopies(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${available}/${book.copies}`;
}

function listBooks() {
  const books = readData('books');
  const loans = readData('loans');
  return {
    code: 0,
    lines: books.map(book => formatBookLine(book, loans)),
  };
}

module.exports = { normalizeCode, availableCopies, formatBookLine, listBooks };
