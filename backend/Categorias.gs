/**
 * CRUD Categorias
 */

function getCategorias() {
  const sheet = getSheet('categorias');
  return sheetToArray(sheet).sort((a, b) => (a.orden || 0) - (b.orden || 0));
}

function createCategoria(data) {
  const sheet = getSheet('categorias');
  const id = generateId('C');

  sheet.appendRow([
    id,
    data.nombre || '',
    data.icono || 'code',
    data.color || '#3B82F6',
    data.orden || 1
  ]);

  return { id: id, nombre: data.nombre, icono: data.icono, color: data.color, orden: data.orden };
}

function updateCategoria(id, data) {
  const sheet = getSheet('categorias');
  const rowIndex = findRowIndex(sheet, id);
  if (rowIndex === -1) throw new Error('Categoria no encontrada');

  const row = sheet.getRange(rowIndex, 1, 1, 5).getValues()[0];

  sheet.getRange(rowIndex, 1, 1, 5).setValues([[
    id,
    data.nombre !== undefined ? data.nombre : row[1],
    data.icono !== undefined ? data.icono : row[2],
    data.color !== undefined ? data.color : row[3],
    data.orden !== undefined ? data.orden : row[4]
  ]]);

  return { id: id };
}

function deleteCategoria(id) {
  const sheet = getSheet('categorias');
  const rowIndex = findRowIndex(sheet, id);
  if (rowIndex === -1) throw new Error('Categoria no encontrada');

  sheet.deleteRow(rowIndex);

  // Delete associated bookmarks
  const bmSheet = getSheet('bookmarks');
  const bmData = bmSheet.getDataRange().getValues();
  for (let i = bmData.length - 1; i >= 1; i--) {
    if (bmData[i][1] === id) {
      bmSheet.deleteRow(i + 1);
    }
  }

  return { deleted: true };
}
