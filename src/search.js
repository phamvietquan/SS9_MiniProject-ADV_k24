const { readData } = require('./store');
const { formatBookLine } = require('./library');

function stripAccents(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function searchBooks(args) {
  const rawQuery = (args || []).join(' ').trim();
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const books = readData('books');
  const loans = readData('loans');
  const keyword = stripAccents(rawQuery);

  const matches = books.filter(book =>
    stripAccents(book.name).includes(keyword) || stripAccents(book.author).includes(keyword),
  );

  if (!matches.length) {
    return { code: 0, lines: [`Không tìm thấy sách khớp "${rawQuery}"`] };
  }

  return {
    code: 0,
    lines: matches.map(book => formatBookLine(book, loans)),
  };
}

module.exports = { stripAccents, searchBooks };
