/**
 * CRUD Bookmarks
 */

function getBookmarks() {
  const sheet = getSheet('bookmarks');
  return sheetToArray(sheet).map(b => ({
    ...b,
    favorito: b.favorito === true || b.favorito === 'true'
  }));
}

function getBookmarksByCategoria(categoriaId) {
  return getBookmarks().filter(b => b.categoria_id === categoriaId);
}

function createBookmark(data) {
  const sheet = getSheet('bookmarks');
  const id = generateId('B');
  const now = new Date().toISOString();

  sheet.appendRow([
    id,
    data.categoria_id || '',
    data.nombre || '',
    data.url || '',
    data.descripcion || '',
    data.tags || '',
    data.favorito ? 'true' : 'false',
    now
  ]);

  return { id: id, categoria_id: data.categoria_id, nombre: data.nombre, url: data.url, descripcion: data.descripcion, tags: data.tags, favorito: !!data.favorito, created_at: now };
}

function updateBookmark(id, data) {
  const sheet = getSheet('bookmarks');
  const rowIndex = findRowIndex(sheet, id);
  if (rowIndex === -1) throw new Error('Bookmark no encontrado');

  const row = sheet.getRange(rowIndex, 1, 1, 8).getValues()[0];

  sheet.getRange(rowIndex, 1, 1, 8).setValues([[
    id,
    data.categoria_id !== undefined ? data.categoria_id : row[1],
    data.nombre !== undefined ? data.nombre : row[2],
    data.url !== undefined ? data.url : row[3],
    data.descripcion !== undefined ? data.descripcion : row[4],
    data.tags !== undefined ? data.tags : row[5],
    data.favorito !== undefined ? (data.favorito ? 'true' : 'false') : row[6],
    row[7]
  ]]);

  return { id: id };
}

function deleteBookmark(id) {
  const sheet = getSheet('bookmarks');
  const rowIndex = findRowIndex(sheet, id);
  if (rowIndex === -1) throw new Error('Bookmark no encontrado');

  sheet.deleteRow(rowIndex);
  return { deleted: true };
}
