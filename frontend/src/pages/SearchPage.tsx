import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, ExternalLink, Package, Bookmark, FileSpreadsheet, FolderOpen, FileText, Globe, Loader2 } from 'lucide-react'
import { searchGlobal } from '../services/api'
import { useApp } from '../context/AppContext'
import type { Proyecto, ProjectLink, Bookmark as BookmarkType } from '../types'

const tipoIcons: Record<string, React.ElementType> = {
  sheet: FileSpreadsheet,
  drive: FolderOpen,
  docs: FileText,
  otro: Globe,
}

type SearchResults = {
  proyectos: (Proyecto & { matchedLinks: ProjectLink[] })[]
  bookmarks: BookmarkType[]
}

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const { state } = useApp()
  const [results, setResults] = useState<SearchResults>({ proyectos: [], bookmarks: [] })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query.trim()) {
      setResults({ proyectos: [], bookmarks: [] })
      return
    }
    setLoading(true)
    searchGlobal(query)
      .then(setResults)
      .catch(() => setResults({ proyectos: [], bookmarks: [] }))
      .finally(() => setLoading(false))
  }, [query])

  if (!query.trim()) {
    return (
      <div className="text-center py-20">
        <Search size={48} className="text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">Usa la barra de busqueda para encontrar proyectos y bookmarks</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-blue-600" />
      </div>
    )
  }

  const totalResults = results.proyectos.length + results.bookmarks.length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Resultados para "{query}"
        </h1>
        <p className="text-sm text-gray-500">{totalResults} resultado{totalResults !== 1 ? 's' : ''} encontrado{totalResults !== 1 ? 's' : ''}</p>
      </div>

      {totalResults === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <Search size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No se encontraron resultados para "{query}"</p>
        </div>
      )}

      {results.proyectos.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Package size={16} /> En Proyectos
          </h2>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {results.proyectos.map(p => (
              <div key={p.id} className="p-4">
                <Link to={`/projects/${p.id}`} className="font-medium text-blue-600 hover:underline">
                  {p.nombre}
                </Link>
                <p className="text-sm text-gray-500 mt-1">{p.descripcion}</p>
                {p.matchedLinks.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {p.matchedLinks.map(link => {
                      const Icon = tipoIcons[link.tipo] || Globe
                      return (
                        <div key={link.id} className="flex items-center justify-between pl-4 border-l-2 border-gray-200">
                          <div className="flex items-center gap-2">
                            <Icon size={14} className="text-gray-400" />
                            <span className="text-sm text-gray-700">{link.nombre}</span>
                            <span className="text-xs text-gray-400 truncate max-w-xs">{link.url}</span>
                          </div>
                          <a href={link.url} target="_blank" rel="noopener noreferrer" className="p-1 text-gray-400 hover:text-blue-600">
                            <ExternalLink size={14} />
                          </a>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {results.bookmarks.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Bookmark size={16} /> En Bookmarks
          </h2>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {results.bookmarks.map(bm => {
              const cat = state.categorias.find(c => c.id === bm.categoria_id)
              return (
                <div key={bm.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-gray-900">{bm.nombre}</p>
                    <p className="text-xs text-gray-400">{bm.url}</p>
                    {bm.tags && (
                      <div className="flex gap-1 mt-1">
                        {bm.tags.split(',').map(tag => (
                          <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">#{tag.trim()}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {cat && <span className="text-xs font-medium" style={{ color: cat.color }}>{cat.nombre}</span>}
                    <a href={bm.url} target="_blank" rel="noopener noreferrer" className="p-1 text-gray-400 hover:text-blue-600">
                      <ExternalLink size={16} />
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
