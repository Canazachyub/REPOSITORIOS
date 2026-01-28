import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, Link2, Star, FolderOpen, ExternalLink, Github, ArrowRight, Loader2, RefreshCw, Check } from 'lucide-react'
import { useApp } from '../context/AppContext'

const statIcons = [
  { key: 'totalProyectos', label: 'Proyectos', icon: Package, color: 'bg-blue-50 text-blue-600' },
  { key: 'totalLinks', label: 'Links', icon: Link2, color: 'bg-green-50 text-green-600' },
  { key: 'totalFavoritos', label: 'Favoritos', icon: Star, color: 'bg-yellow-50 text-yellow-600' },
  { key: 'totalCategorias', label: 'Categorias', icon: FolderOpen, color: 'bg-purple-50 text-purple-600' },
] as const

export default function DashboardPage() {
  const { state, syncGitHub, clearSyncResult } = useApp()
  const { stats, proyectos, bookmarks, loading, syncing, syncResult } = state
  const [showSyncNotif, setShowSyncNotif] = useState(false)

  useEffect(() => {
    if (syncResult) {
      setShowSyncNotif(true)
      const timer = setTimeout(() => {
        setShowSyncNotif(false)
        clearSyncResult()
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [syncResult, clearSyncResult])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-blue-600" />
      </div>
    )
  }

  const recentProyectos = [...proyectos]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 3)

  const favoritos = bookmarks.filter(b => b.favorito).slice(0, 6)

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hola, Yubert!</h1>
          <p className="text-gray-500 mt-1">Aqui tienes un resumen de tus enlaces y proyectos.</p>
        </div>
        <button
          onClick={syncGitHub}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Sincronizando...' : 'Sync GitHub'}
        </button>
      </div>

      {showSyncNotif && syncResult && (
        <div className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${
          syncResult.synced > 0 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
        }`}>
          <Check size={16} />
          {syncResult.synced > 0
            ? `${syncResult.synced} repo${syncResult.synced > 1 ? 's' : ''} nuevo${syncResult.synced > 1 ? 's' : ''} sincronizado${syncResult.synced > 1 ? 's' : ''}`
            : `Todo al dia - ${syncResult.total} repos en GitHub`
          }
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statIcons.map(s => (
          <div key={s.key} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center mb-3`}>
              <s.icon size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats[s.key]}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {favoritos.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Star size={20} className="text-yellow-500" />
              Accesos Rapidos
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {favoritos.map(b => (
              <a
                key={b.id}
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-full hover:border-blue-300 hover:bg-blue-50 transition-colors text-sm font-medium text-gray-700"
              >
                <ExternalLink size={14} />
                {b.nombre}
              </a>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Package size={20} className="text-blue-500" />
            Proyectos Recientes
          </h2>
          <Link to="/projects" className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
            Ver todos <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recentProyectos.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <h3 className="font-semibold text-gray-900 mb-1">{p.nombre}</h3>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">{p.descripcion}</p>
              <div className="flex items-center gap-2">
                <Link
                  to={`/projects/${p.id}`}
                  className="flex-1 text-center px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Abrir
                </Link>
                {p.github_url && (
                  <a
                    href={p.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    <Github size={18} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
