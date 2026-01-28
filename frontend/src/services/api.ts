import type { Proyecto, ProjectLink, Categoria, Bookmark } from '../types'

const BASE_URL = 'https://script.google.com/macros/s/AKfycbyAhhaDY4XSygfHXmLm1h1eJG194iS10zPtNSJHFfV2ob28yaAfSIs3SSP5-H-hyzWh/exec'

async function apiGet<T>(action: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(BASE_URL)
  url.searchParams.set('action', action)
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v)
  }
  const res = await fetch(url.toString())
  const json = await res.json()
  if (!json.success) throw new Error(json.error || 'Error en la API')
  return json.data
}

async function apiPost<T>(action: string, body: Record<string, unknown>, id?: string): Promise<T> {
  const url = new URL(BASE_URL)
  url.searchParams.set('action', action)
  if (id) url.searchParams.set('id', id)
  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(body),
  })
  const json = await res.json()
  if (!json.success) throw new Error(json.error || 'Error en la API')
  return json.data
}

// Proyectos
export async function getProyectos(): Promise<Proyecto[]> {
  return apiGet<Proyecto[]>('getProyectos')
}

export async function getProyecto(id: string): Promise<Proyecto & { links: ProjectLink[] }> {
  return apiGet<Proyecto & { links: ProjectLink[] }>('getProyecto', { id })
}

export async function createProyecto(data: Omit<Proyecto, 'id' | 'created_at' | 'updated_at'>): Promise<Proyecto> {
  return apiPost<Proyecto>('createProyecto', data as Record<string, unknown>)
}

export async function updateProyecto(id: string, data: Partial<Proyecto>): Promise<Proyecto> {
  return apiPost<Proyecto>('updateProyecto', data as Record<string, unknown>, id)
}

export async function deleteProyecto(id: string): Promise<{ deleted: boolean }> {
  return apiPost<{ deleted: boolean }>('deleteProyecto', {}, id)
}

// Links
export async function getLinksByProyecto(proyectoId: string): Promise<ProjectLink[]> {
  return apiGet<ProjectLink[]>('getLinksByProyecto', { id: proyectoId })
}

export async function createLink(data: Omit<ProjectLink, 'id'>): Promise<ProjectLink> {
  return apiPost<ProjectLink>('createLink', data as Record<string, unknown>)
}

export async function updateLink(id: string, data: Partial<ProjectLink>): Promise<ProjectLink> {
  return apiPost<ProjectLink>('updateLink', data as Record<string, unknown>, id)
}

export async function deleteLink(id: string): Promise<{ deleted: boolean }> {
  return apiPost<{ deleted: boolean }>('deleteLink', {}, id)
}

// Categorias
export async function getCategorias(): Promise<Categoria[]> {
  return apiGet<Categoria[]>('getCategorias')
}

export async function createCategoria(data: Omit<Categoria, 'id'>): Promise<Categoria> {
  return apiPost<Categoria>('createCategoria', data as Record<string, unknown>)
}

export async function updateCategoria(id: string, data: Partial<Categoria>): Promise<Categoria> {
  return apiPost<Categoria>('updateCategoria', data as Record<string, unknown>, id)
}

export async function deleteCategoria(id: string): Promise<{ deleted: boolean }> {
  return apiPost<{ deleted: boolean }>('deleteCategoria', {}, id)
}

// Bookmarks
export async function getBookmarks(): Promise<Bookmark[]> {
  return apiGet<Bookmark[]>('getBookmarks')
}

export async function getBookmarksByCategoria(categoriaId: string): Promise<Bookmark[]> {
  return apiGet<Bookmark[]>('getBookmarksByCategoria', { id: categoriaId })
}

export async function createBookmark(data: Omit<Bookmark, 'id' | 'created_at'>): Promise<Bookmark> {
  return apiPost<Bookmark>('createBookmark', data as Record<string, unknown>)
}

export async function updateBookmark(id: string, data: Partial<Bookmark>): Promise<Bookmark> {
  return apiPost<Bookmark>('updateBookmark', data as Record<string, unknown>, id)
}

export async function deleteBookmark(id: string): Promise<{ deleted: boolean }> {
  return apiPost<{ deleted: boolean }>('deleteBookmark', {}, id)
}

// GitHub Sync
export async function syncGitHub(): Promise<{ synced: number; total: number }> {
  return apiGet('syncGitHub')
}

// Search
export async function searchGlobal(query: string): Promise<{ proyectos: (Proyecto & { matchedLinks: ProjectLink[] })[]; bookmarks: Bookmark[] }> {
  return apiGet('search', { q: query })
}

// Stats
export async function getStats(): Promise<{
  totalProyectos: number
  totalLinks: number
  totalFavoritos: number
  totalCategorias: number
  totalBookmarks: number
}> {
  return apiGet('getStats')
}
