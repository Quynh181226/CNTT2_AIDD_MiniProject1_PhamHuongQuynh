// Lệnh search: tìm sách theo từ khóa không dấu trên tên sách và tên tác giả.
const { readData } = require('./store');
const { formatBookLine } = require('./helpers');

function unaccent(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

function handleSearch(args) {
  const rawQuery = (args || []).join(' ').trim();
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const query = unaccent(rawQuery);
  const books = readData('books');
  const loans = readData('loans');
  const matches = books.filter(book =>
    unaccent(book.name).includes(query) || unaccent(book.author).includes(query)
  );

  if (!matches.length) {
    return { code: 0, lines: [`Không tìm thấy sách khớp "${rawQuery}"`] };
  }

  return {
    code: 0,
    lines: matches.map(book => formatBookLine(book, loans)),
  };
}

module.exports = { unaccent, handleSearch };
