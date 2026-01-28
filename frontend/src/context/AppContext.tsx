import { createContext, useContext, useReducer, useCallback, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { Proyecto, ProjectLink, Categoria, Bookmark } from '../types'
import * as api from '../services/api'

interface Stats {
  totalProyectos: number
  totalLinks: number
  totalFavoritos: number
  totalCategorias: number
  totalBookmarks: number
}

interface AppState {
  proyectos: Proyecto[]
  links: Record<string, ProjectLink[]>
  categorias: Categoria[]
  bookmarks: Bookmark[]
  stats: Stats
  loading: boolean
  syncing: boolean
  syncResult: { synced: number; total: number } | null
}

type Action =
  | { type: 'SET_DATA'; proyectos: Proyecto[]; categorias: Categoria[]; bookmarks: Bookmark[]; stats: Stats }
  | { type: 'SET_LINKS'; proyectoId: string; links: ProjectLink[] }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_SYNCING'; syncing: boolean }
  | { type: 'SET_SYNC_RESULT'; result: { synced: number; total: number } | null }

const initialState: AppState = {
  proyectos: [],
  links: {},
  categorias: [],
  bookmarks: [],
  stats: { totalProyectos: 0, totalLinks: 0, totalFavoritos: 0, totalCategorias: 0, totalBookmarks: 0 },
  loading: true,
  syncing: false,
  syncResult: null,
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_DATA':
      return { ...state, proyectos: action.proyectos, categorias: action.categorias, bookmarks: action.bookmarks, stats: action.stats, loading: false }
    case 'SET_LINKS':
      return { ...state, links: { ...state.links, [action.proyectoId]: action.links } }
    case 'SET_LOADING':
      return { ...state, loading: action.loading }
    case 'SET_SYNCING':
      return { ...state, syncing: action.syncing }
    case 'SET_SYNC_RESULT':
      return { ...state, syncResult: action.result }
    default:
      return state
  }
}

interface AppContextValue {
  state: AppState
  refresh: () => Promise<void>
  loadLinks: (proyectoId: string) => Promise<void>
  addProyecto: (data: Omit<Proyecto, 'id' | 'created_at' | 'updated_at'>) => Promise<Proyecto>
  editProyecto: (id: string, data: Partial<Proyecto>) => Promise<void>
  removeProyecto: (id: string) => Promise<void>
  addLink: (data: Omit<ProjectLink, 'id'>) => Promise<void>
  editLink: (id: string, data: Partial<ProjectLink>) => Promise<void>
  removeLink: (id: string, proyectoId: string) => Promise<void>
  addCategoria: (data: Omit<Categoria, 'id'>) => Promise<void>
  editCategoria: (id: string, data: Partial<Categoria>) => Promise<void>
  removeCategoria: (id: string) => Promise<void>
  addBookmark: (data: Omit<Bookmark, 'id' | 'created_at'>) => Promise<void>
  editBookmark: (id: string, data: Partial<Bookmark>) => Promise<void>
  removeBookmark: (id: string) => Promise<void>
  toggleFavorito: (id: string) => Promise<void>
  syncGitHub: () => Promise<void>
  clearSyncResult: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const refresh = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', loading: true })
    try {
      const [proyectos, categorias, bookmarks, stats] = await Promise.all([
        api.getProyectos(),
        api.getCategorias(),
        api.getBookmarks(),
        api.getStats(),
      ])
      dispatch({ type: 'SET_DATA', proyectos, categorias, bookmarks, stats })
    } catch (err) {
      console.error('Error cargando datos:', err)
      dispatch({ type: 'SET_LOADING', loading: false })
    }
  }, [])

  const loadLinks = useCallback(async (proyectoId: string) => {
    const links = await api.getLinksByProyecto(proyectoId)
    dispatch({ type: 'SET_LINKS', proyectoId, links })
  }, [])

  const addProyecto = useCallback(async (data: Omit<Proyecto, 'id' | 'created_at' | 'updated_at'>) => {
    const p = await api.createProyecto(data)
    await refresh()
    return p
  }, [refresh])

  const editProyecto = useCallback(async (id: string, data: Partial<Proyecto>) => {
    await api.updateProyecto(id, data)
    await refresh()
  }, [refresh])

  const removeProyecto = useCallback(async (id: string) => {
    await api.deleteProyecto(id)
    await refresh()
  }, [refresh])

  const addLink = useCallback(async (data: Omit<ProjectLink, 'id'>) => {
    await api.createLink(data)
    await refresh()
    await loadLinks(data.proyecto_id)
  }, [refresh, loadLinks])

  const editLink = useCallback(async (id: string, data: Partial<ProjectLink>) => {
    await api.updateLink(id, data)
    await refresh()
  }, [refresh])

  const removeLink = useCallback(async (id: string, proyectoId: string) => {
    await api.deleteLink(id)
    await refresh()
    await loadLinks(proyectoId)
  }, [refresh, loadLinks])

  const addCategoria = useCallback(async (data: Omit<Categoria, 'id'>) => {
    await api.createCategoria(data)
    await refresh()
  }, [refresh])

  const editCategoria = useCallback(async (id: string, data: Partial<Categoria>) => {
    await api.updateCategoria(id, data)
    await refresh()
  }, [refresh])

  const removeCategoria = useCallback(async (id: string) => {
    await api.deleteCategoria(id)
    await refresh()
  }, [refresh])

  const addBookmark = useCallback(async (data: Omit<Bookmark, 'id' | 'created_at'>) => {
    await api.createBookmark(data)
    await refresh()
  }, [refresh])

  const editBookmark = useCallback(async (id: string, data: Partial<Bookmark>) => {
    await api.updateBookmark(id, data)
    await refresh()
  }, [refresh])

  const removeBookmark = useCallback(async (id: string) => {
    await api.deleteBookmark(id)
    await refresh()
  }, [refresh])

  const syncGitHub = useCallback(async () => {
    dispatch({ type: 'SET_SYNCING', syncing: true })
    try {
      const result = await api.syncGitHub()
      dispatch({ type: 'SET_SYNC_RESULT', result })
      if (result.synced > 0) {
        await refresh()
      }
    } catch (err) {
      console.error('Error sincronizando GitHub:', err)
    } finally {
      dispatch({ type: 'SET_SYNCING', syncing: false })
    }
  }, [refresh])

  const clearSyncResult = useCallback(() => {
    dispatch({ type: 'SET_SYNC_RESULT', result: null })
  }, [])

  useEffect(() => {
    refresh().then(() => syncGitHub())
  }, [refresh, syncGitHub])

  const toggleFavorito = useCallback(async (id: string) => {
    const bookmark = state.bookmarks.find(b => b.id === id)
    if (bookmark) {
      await api.updateBookmark(id, { favorito: !bookmark.favorito })
      await refresh()
    }
  }, [state.bookmarks, refresh])

  const value: AppContextValue = {
    state, refresh, loadLinks,
    addProyecto, editProyecto, removeProyecto,
    addLink, editLink, removeLink,
    addCategoria, editCategoria, removeCategoria,
    addBookmark, editBookmark, removeBookmark, toggleFavorito,
    syncGitHub, clearSyncResult,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
