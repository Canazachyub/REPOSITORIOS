/**
 * LinkHub - Backend API (Google Apps Script)
 * Sheet ID: 1HRcLDijPdyd2p9-KaFHIHK_bE_yQF00Ovne0AAIa3TI
 */

const SHEET_ID = '1HRcLDijPdyd2p9-KaFHIHK_bE_yQF00Ovne0AAIa3TI';

function doGet(e) {
  return handleRequest(e, 'GET');
}

function doPost(e) {
  return handleRequest(e, 'POST');
}

function handleRequest(e, method) {
  try {
    const params = e.parameter || {};
    const action = params.action || '';
    const id = params.id || '';
    let body = {};

    if (method === 'POST' && e.postData) {
      body = JSON.parse(e.postData.contents);
      // Support method override for PUT/DELETE
      if (body._method) {
        method = body._method;
        delete body._method;
      }
    }

    let result;

    switch (action) {
      // Proyectos
      case 'getProyectos':
        result = getProyectos();
        break;
      case 'getProyecto':
        result = getProyecto(id);
        break;
      case 'createProyecto':
        result = createProyecto(body);
        break;
      case 'updateProyecto':
        result = updateProyecto(id, body);
        break;
      case 'deleteProyecto':
        result = deleteProyecto(id);
        break;

      // Links
      case 'getLinksByProyecto':
        result = getLinksByProyecto(id);
        break;
      case 'createLink':
        result = createLink(body);
        break;
      case 'updateLink':
        result = updateLink(id, body);
        break;
      case 'deleteLink':
        result = deleteLink(id);
        break;

      // Categorias
      case 'getCategorias':
        result = getCategorias();
        break;
      case 'createCategoria':
        result = createCategoria(body);
        break;
      case 'updateCategoria':
        result = updateCategoria(id, body);
        break;
      case 'deleteCategoria':
        result = deleteCategoria(id);
        break;

      // Bookmarks
      case 'getBookmarks':
        result = getBookmarks();
        break;
      case 'getBookmarksByCategoria':
        result = getBookmarksByCategoria(id);
        break;
      case 'createBookmark':
        result = createBookmark(body);
        break;
      case 'updateBookmark':
        result = updateBookmark(id, body);
        break;
      case 'deleteBookmark':
        result = deleteBookmark(id);
        break;

      // Search & Stats
      case 'search':
        result = searchGlobal(params.q || '');
        break;
      case 'getStats':
        result = getStats();
        break;

      // GitHub Sync
      case 'syncGitHub':
        result = syncGitHubRepos();
        break;

      // Setup
      case 'setup':
        result = setupSheets();
        break;

      default:
        result = { error: 'Accion no reconocida: ' + action };
    }

    return jsonResponse({ success: true, data: result });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message });
  }
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
