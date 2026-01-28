/**
 * Utilidades y helpers
 */

function getSheet(name) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  return ss.getSheetByName(name);
}

function generateId(prefix) {
  return prefix + new Date().getTime().toString(36) + Math.random().toString(36).substr(2, 4);
}

function sheetToArray(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

function findRowIndex(sheet, id) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) return i + 1; // 1-indexed for sheets
  }
  return -1;
}

function setupSheets() {
  const ss = SpreadsheetApp.openById(SHEET_ID);

  // Proyectos
  let sheet = ss.getSheetByName('proyectos');
  if (!sheet) {
    sheet = ss.insertSheet('proyectos');
    sheet.getRange(1, 1, 1, 6).setValues([['id', 'nombre', 'descripcion', 'github_url', 'created_at', 'updated_at']]);
  }

  // Links
  sheet = ss.getSheetByName('links');
  if (!sheet) {
    sheet = ss.insertSheet('links');
    sheet.getRange(1, 1, 1, 6).setValues([['id', 'proyecto_id', 'tipo', 'nombre', 'url', 'orden']]);
  }

  // Categorias
  sheet = ss.getSheetByName('categorias');
  if (!sheet) {
    sheet = ss.insertSheet('categorias');
    sheet.getRange(1, 1, 1, 5).setValues([['id', 'nombre', 'icono', 'color', 'orden']]);
  }

  // Bookmarks
  sheet = ss.getSheetByName('bookmarks');
  if (!sheet) {
    sheet = ss.insertSheet('bookmarks');
    sheet.getRange(1, 1, 1, 8).setValues([['id', 'categoria_id', 'nombre', 'url', 'descripcion', 'tags', 'favorito', 'created_at']]);
  }

  return { message: 'Hojas creadas correctamente' };
}
