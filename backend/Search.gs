/**
 * Busqueda global y estadisticas
 */

function searchGlobal(query) {
  if (!query || !query.trim()) return { proyectos: [], bookmarks: [] };

  const q = query.toLowerCase().trim();

  // Search in projects
  const proyectos = getProyectos();
  const links = sheetToArray(getSheet('links'));
  const matchedProyectos = [];

  proyectos.forEach(p => {
    const projectLinks = links.filter(l => l.proyecto_id === p.id);
    const matchedLinks = projectLinks.filter(l =>
      (l.nombre || '').toLowerCase().indexOf(q) >= 0 ||
      (l.url || '').toLowerCase().indexOf(q) >= 0
    );

    const projectMatches =
      (p.nombre || '').toLowerCase().indexOf(q) >= 0 ||
      (p.descripcion || '').toLowerCase().indexOf(q) >= 0;

    if (projectMatches || matchedLinks.length > 0) {
      matchedProyectos.push({
        ...p,
        matchedLinks: matchedLinks.length > 0 ? matchedLinks : projectLinks
      });
    }
  });

  // Search in bookmarks
  const bookmarks = getBookmarks();
  const matchedBookmarks = bookmarks.filter(b =>
    (b.nombre || '').toLowerCase().indexOf(q) >= 0 ||
    (b.descripcion || '').toLowerCase().indexOf(q) >= 0 ||
    (b.tags || '').toLowerCase().indexOf(q) >= 0 ||
    (b.url || '').toLowerCase().indexOf(q) >= 0
  );

  return { proyectos: matchedProyectos, bookmarks: matchedBookmarks };
}

function getStats() {
  const proyectos = getProyectos();
  const links = sheetToArray(getSheet('links'));
  const categorias = getCategorias();
  const bookmarks = getBookmarks();

  return {
    totalProyectos: proyectos.length,
    totalLinks: links.length,
    totalFavoritos: bookmarks.filter(b => b.favorito).length,
    totalCategorias: categorias.length,
    totalBookmarks: bookmarks.length
  };
}
