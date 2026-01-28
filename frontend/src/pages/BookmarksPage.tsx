import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Plus, Star, ExternalLink, Trash2, Edit3, Bookmark,
  Code, Bot, Folder, FileText, Wrench, Grid3X3, List, ArrowLeft, Loader2
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/common/Modal'
import type { Bookmark as BookmarkType, Categoria } from '../types'

const iconMap: Record<string, React.ElementType> = {
  code: Code, bot: Bot, folder: Folder, 'file-text': FileText, wrench: Wrench,
}

export default function BookmarksPage() {
  const { categoryId } = useParams<{ categoryId: string }>()
  const navigate = useNavigate()
  const {
    state, addBookmark, editBookmark, removeBookmark, toggleFavorito,
    addCategoria, editCategoria, removeCategoria,
  } = useApp()

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showOnlyFavs, setShowOnlyFavs] = useState(false)
  const [showBookmarkModal, setShowBookmarkModal] = useState(false)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [editingBookmark, setEditingBookmark] = useState<BookmarkType | null>(null)
  const [editingCategory, setEditingCategory] = useState<Categoria | null>(null)
  const [saving, setSaving] = useState(false)

  const [bmForm, setBmForm] = useState({ nombre: '', url: '', descripcion: '', tags: '', categoria_id: '', favorito: false })
  const [catForm, setCatForm] = useState({ nombre: '', icono: 'code', color: '#3B82F6', orden: 0 })

  const selectedCategory = categoryId ? state.categorias.find(c => c.id === categoryId) : null

  let displayBookmarks = categoryId
    ? state.bookmarks.filter(b => b.categoria_id === categoryId)
    : state.bookmarks

  if (showOnlyFavs) displayBookmarks = displayBookmarks.filter(b => b.favorito)

  function getBookmarkCount(catId: string) {
    return state.bookmarks.filter(b => b.categoria_id === catId).length
  }

  function openNewBookmark() {
    setBmForm({ nombre: '', url: '', descripcion: '', tags: '', categoria_id: categoryId || state.categorias[0]?.id || '', favorito: false })
    setEditingBookmark(null)
    setShowBookmarkModal(true)
  }

  function openEditBookmark(bm: BookmarkType) {
    setBmForm({ nombre: bm.nombre, url: bm.url, descripcion: bm.descripcion, tags: bm.tags, categoria_id: bm.categoria_id, favorito: bm.favorito })
    setEditingBookmark(bm)
    setShowBookmarkModal(true)
  }

  async function handleBookmarkSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!bmForm.nombre.trim() || !bmForm.url.trim() || saving) return
    setSaving(true)
    try {
      if (editingBookmark) {
        await editBookmark(editingBookmark.id, bmForm)
      } else {
        await addBookmark(bmForm)
      }
      setShowBookmarkModal(false)
    } finally {
      setSaving(false)
    }
  }

  function openNewCategory() {
    setCatForm({ nombre: '', icono: 'code', color: '#3B82F6', orden: state.categorias.length + 1 })
    setEditingCategory(null)
    setShowCategoryModal(true)
  }

  function openEditCategory(cat: Categoria) {
    setCatForm({ nombre: cat.nombre, icono: cat.icono, color: cat.color, orden: cat.orden })
    setEditingCategory(cat)
    setShowCategoryModal(true)
  }

  async function handleCategorySubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!catForm.nombre.trim() || saving) return
    setSaving(true)
    try {
      if (editingCategory) {
        await editCategoria(editingCategory.id, catForm)
      } else {
        await addCategoria(catForm)
      }
      setShowCategoryModal(false)
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteCategory(id: string) {
    if (confirm('Eliminar esta categoria y todos sus bookmarks?')) {
      await removeCategoria(id)
      if (categoryId === id) navigate('/bookmarks')
    }
  }

  const iconOptions = [
    { value: 'code', Icon: Code },
    { value: 'bot', Icon: Bot },
    { value: 'folder', Icon: Folder },
    { value: 'file-text', Icon: FileText },
    { value: 'wrench', Icon: Wrench },
  ]

  if (state.loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="flex gap-6 min-h-[calc(100vh-8rem)]">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 hidden lg:block">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Categorias</h2>
        <nav className="space-y-1">
          <Link
            to="/bookmarks"
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              !categoryId ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span className="flex items-center gap-2"><Bookmark size={16} /> Todos</span>
            <span className="text-xs text-gray-400">{state.bookmarks.length}</span>
          </Link>
          {state.categorias.map(cat => {
            const Icon = iconMap[cat.icono] || Code
            const isActive = categoryId === cat.id
            return (
              <div key={cat.id} className="group relative">
                <Link
                  to={`/bookmarks/${cat.id}`}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon size={16} style={{ color: cat.color }} />
                    {cat.nombre}
                  </span>
                  <span className="text-xs text-gray-400">{getBookmarkCount(cat.id)}</span>
                </Link>
                <div className="absolute right-1 top-1 hidden group-hover:flex gap-0.5">
                  <button onClick={() => openEditCategory(cat)} className="p-1 rounded hover:bg-gray-200 text-gray-400">
                    <Edit3 size={12} />
                  </button>
                  <button onClick={() => handleDeleteCategory(cat.id)} className="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-500">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            )
          })}
        </nav>
        <button
          onClick={openNewCategory}
          className="mt-3 w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <Plus size={16} /> Nueva categoria
        </button>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {selectedCategory ? (
              <>
                <Link to="/bookmarks" className="text-gray-400 hover:text-gray-600 lg:hidden">
                  <ArrowLeft size={20} />
                </Link>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: selectedCategory.color + '20', color: selectedCategory.color }}>
                  {(() => { const I = iconMap[selectedCategory.icono] || Code; return <I size={18} /> })()}
                </div>
                <h1 className="text-xl font-bold text-gray-900">{selectedCategory.nombre}</h1>
                <span className="text-sm text-gray-400">{displayBookmarks.length} enlaces</span>
              </>
            ) : (
              <h1 className="text-xl font-bold text-gray-900">Todos los Bookmarks</h1>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowOnlyFavs(!showOnlyFavs)}
              className={`p-2 rounded-lg ${showOnlyFavs ? 'bg-yellow-50 text-yellow-600' : 'text-gray-400 hover:bg-gray-100'}`}
            >
              <Star size={18} />
            </button>
            <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-gray-200' : 'text-gray-400 hover:bg-gray-100'}`}>
              <Grid3X3 size={18} />
            </button>
            <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-gray-200' : 'text-gray-400 hover:bg-gray-100'}`}>
              <List size={18} />
            </button>
            <button onClick={openNewBookmark} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
              <Plus size={18} /> Nuevo
            </button>
          </div>
        </div>

        {/* Mobile category pills */}
        <div className="lg:hidden flex gap-2 overflow-x-auto pb-3 mb-4">
          <Link to="/bookmarks" className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium ${!categoryId ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
            Todos
          </Link>
          {state.categorias.map(cat => (
            <Link key={cat.id} to={`/bookmarks/${cat.id}`} className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium ${categoryId === cat.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
              {cat.nombre}
            </Link>
          ))}
        </div>

        {displayBookmarks.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-gray-400 mb-2">No hay bookmarks</p>
            <button onClick={openNewBookmark} className="text-blue-600 hover:underline text-sm">Agregar uno</button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {displayBookmarks.map(bm => {
              const cat = state.categorias.find(c => c.id === bm.categoria_id)
              return (
                <div key={bm.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow group">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 truncate">{bm.nombre}</h3>
                    <button onClick={() => toggleFavorito(bm.id)} className="shrink-0">
                      <Star size={18} className={bm.favorito ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 truncate mb-2">{bm.url}</p>
                  {bm.descripcion && <p className="text-sm text-gray-500 mb-3 line-clamp-2">{bm.descripcion}</p>}
                  {bm.tags && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {bm.tags.split(',').map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">#{tag.trim()}</span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    {cat && <span className="text-xs font-medium" style={{ color: cat.color }}>{cat.nombre}</span>}
                    <div className="flex items-center gap-1">
                      <a href={bm.url} target="_blank" rel="noopener noreferrer" className="p-1 rounded hover:bg-blue-50 text-gray-400 hover:text-blue-600">
                        <ExternalLink size={16} />
                      </a>
                      <button onClick={() => openEditBookmark(bm)} className="p-1 rounded hover:bg-gray-100 text-gray-400 opacity-0 group-hover:opacity-100">
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={async () => { if (confirm('Eliminar bookmark?')) await removeBookmark(bm.id) }}
                        className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {displayBookmarks.map(bm => {
              const cat = state.categorias.find(c => c.id === bm.categoria_id)
              return (
                <div key={bm.id} className="flex items-center justify-between p-4 hover:bg-gray-50 group">
                  <div className="flex items-center gap-3 min-w-0">
                    <button onClick={() => toggleFavorito(bm.id)} className="shrink-0">
                      <Star size={18} className={bm.favorito ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />
                    </button>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">{bm.nombre}</p>
                      <p className="text-xs text-gray-400 truncate">{bm.url}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {bm.tags && bm.tags.split(',').slice(0, 2).map(tag => (
                      <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs hidden sm:inline">#{tag.trim()}</span>
                    ))}
                    {cat && <span className="px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: cat.color + '20', color: cat.color }}>{cat.nombre}</span>}
                    <a href={bm.url} target="_blank" rel="noopener noreferrer" className="p-1 rounded hover:bg-blue-50 text-gray-400 hover:text-blue-600">
                      <ExternalLink size={16} />
                    </a>
                    <button onClick={() => openEditBookmark(bm)} className="p-1 rounded hover:bg-gray-100 text-gray-400 opacity-0 group-hover:opacity-100">
                      <Edit3 size={16} />
                    </button>
                    <button
                      onClick={async () => { if (confirm('Eliminar?')) await removeBookmark(bm.id) }}
                      className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Bookmark Modal */}
      <Modal isOpen={showBookmarkModal} onClose={() => setShowBookmarkModal(false)} title={editingBookmark ? 'Editar bookmark' : 'Nuevo bookmark'}>
        <form onSubmit={handleBookmarkSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input type="text" value={bmForm.nombre} onChange={e => setBmForm({ ...bmForm, nombre: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL *</label>
            <input type="url" value={bmForm.url} onChange={e => setBmForm({ ...bmForm, url: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripcion</label>
            <textarea value={bmForm.descripcion} onChange={e => setBmForm({ ...bmForm, descripcion: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm" rows={2} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
            <select value={bmForm.categoria_id} onChange={e => setBmForm({ ...bmForm, categoria_id: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm">
              {state.categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags (separados por coma)</label>
            <input type="text" value={bmForm.tags} onChange={e => setBmForm({ ...bmForm, tags: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm" placeholder="react, frontend, docs" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="favorito" checked={bmForm.favorito} onChange={e => setBmForm({ ...bmForm, favorito: e.target.checked })} className="rounded" />
            <label htmlFor="favorito" className="text-sm text-gray-700">Marcar como favorito</label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowBookmarkModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 size={16} className="animate-spin" />}
              {editingBookmark ? 'Guardar cambios' : 'Crear bookmark'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal isOpen={showCategoryModal} onClose={() => setShowCategoryModal(false)} title={editingCategory ? 'Editar categoria' : 'Nueva categoria'}>
        <form onSubmit={handleCategorySubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input type="text" value={catForm.nombre} onChange={e => setCatForm({ ...catForm, nombre: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Icono</label>
            <div className="flex gap-2">
              {iconOptions.map(opt => (
                <button key={opt.value} type="button" onClick={() => setCatForm({ ...catForm, icono: opt.value })}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${catForm.icono === opt.value ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                  <opt.Icon size={16} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
            <div className="flex gap-2">
              {['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'].map(color => (
                <button key={color} type="button" onClick={() => setCatForm({ ...catForm, color })}
                  className={`w-8 h-8 rounded-full ${catForm.color === color ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`} style={{ backgroundColor: color }} />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowCategoryModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 size={16} className="animate-spin" />}
              {editingCategory ? 'Guardar' : 'Crear categoria'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
