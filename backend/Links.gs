/**
 * CRUD Links de proyecto
 */

function getLinksByProyecto(proyectoId) {
  const sheet = getSheet('links');
  const allLinks = sheetToArray(sheet);
  return allLinks
    .filter(l => l.proyecto_id === proyectoId)
    .sort((a, b) => (a.orden || 0) - (b.orden || 0));
}

function createLink(data) {
  const sheet = getSheet('links');
  const id = generateId('L');

  sheet.appendRow([
    id,
    data.proyecto_id || '',
    data.tipo || 'otro',
    data.nombre || '',
    data.url || '',
    data.orden || 1
  ]);

  return { id: id, proyecto_id: data.proyecto_id, tipo: data.tipo, nombre: data.nombre, url: data.url, orden: data.orden };
}

function updateLink(id, data) {
  const sheet = getSheet('links');
  const rowIndex = findRowIndex(sheet, id);
  if (rowIndex === -1) throw new Error('Link no encontrado');

  const row = sheet.getRange(rowIndex, 1, 1, 6).getValues()[0];

  sheet.getRange(rowIndex, 1, 1, 6).setValues([[
    id,
    data.proyecto_id !== undefined ? data.proyecto_id : row[1],
    data.tipo !== undefined ? data.tipo : row[2],
    data.nombre !== undefined ? data.nombre : row[3],
    data.url !== undefined ? data.url : row[4],
    data.orden !== undefined ? data.orden : row[5]
  ]]);

  return { id: id };
}

function deleteLink(id) {
  const sheet = getSheet('links');
  const rowIndex = findRowIndex(sheet, id);
  if (rowIndex === -1) throw new Error('Link no encontrado');

  sheet.deleteRow(rowIndex);
  return { deleted: true };
}
