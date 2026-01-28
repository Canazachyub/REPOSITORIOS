/**
 * CRUD Proyectos
 */

function getProyectos() {
  const sheet = getSheet('proyectos');
  return sheetToArray(sheet);
}

function getProyecto(id) {
  const proyectos = getProyectos();
  const proyecto = proyectos.find(p => p.id === id);
  if (!proyecto) throw new Error('Proyecto no encontrado');

  const links = getLinksByProyecto(id);
  return { ...proyecto, links: links };
}

function createProyecto(data) {
  const sheet = getSheet('proyectos');
  const id = generateId('P');
  const now = new Date().toISOString();

  sheet.appendRow([
    id,
    data.nombre || '',
    data.descripcion || '',
    data.github_url || '',
    now,
    now
  ]);

  return { id: id, nombre: data.nombre, descripcion: data.descripcion, github_url: data.github_url, created_at: now, updated_at: now };
}

function updateProyecto(id, data) {
  const sheet = getSheet('proyectos');
  const rowIndex = findRowIndex(sheet, id);
  if (rowIndex === -1) throw new Error('Proyecto no encontrado');

  const row = sheet.getRange(rowIndex, 1, 1, 6).getValues()[0];
  const now = new Date().toISOString();

  sheet.getRange(rowIndex, 1, 1, 6).setValues([[
    id,
    data.nombre !== undefined ? data.nombre : row[1],
    data.descripcion !== undefined ? data.descripcion : row[2],
    data.github_url !== undefined ? data.github_url : row[3],
    row[4],
    now
  ]]);

  return { id: id, updated_at: now };
}

function deleteProyecto(id) {
  const sheet = getSheet('proyectos');
  const rowIndex = findRowIndex(sheet, id);
  if (rowIndex === -1) throw new Error('Proyecto no encontrado');

  sheet.deleteRow(rowIndex);

  // Delete associated links
  const linksSheet = getSheet('links');
  const linksData = linksSheet.getDataRange().getValues();
  for (let i = linksData.length - 1; i >= 1; i--) {
    if (linksData[i][1] === id) {
      linksSheet.deleteRow(i + 1);
    }
  }

  return { deleted: true };
}
