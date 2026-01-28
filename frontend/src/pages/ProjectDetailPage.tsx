import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Github, ExternalLink, Plus, Trash2, Edit3, FileSpreadsheet, FolderOpen, FileText, Globe, Loader2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/common/Modal'
import type { ProjectLink } from '../types'

const tipoIcons = {
  sheet: FileSpreadsheet,
  drive: FolderOpen,
  docs: FileText,
  otro: Globe,
}

const tipoColors = {
  sheet: 'bg-green-100 text-green-700',
  drive: 'bg-yellow-100 text-yellow-700',
  docs: 'bg-blue-100 text-blue-700',
  otro: 'bg-gray-100 text-gray-700',
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { state, loadLinks, addLink, editLink, removeLink, removeProyecto } = useApp()
  const [showLinkModal, setShowLinkModal] = useState(false)
  const [editingLink, setEditingLink] = useState<ProjectLink | null>(null)
  const [linkForm, setLinkForm] = useState({ nombre: '', url: '', tipo: 'sheet' as ProjectLink['tipo'] })
  const [saving, setSaving] = useState(false)

  const proyecto = state.proyectos.find(p => p.id === id)
  const links = id ? (state.links[id] || []) : []

  useEffect(() => {
    if (id) loadLinks(id)
  }, [id, loadLinks])

  if (state.loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-blue-600" />
      </div>
    )
  }

  if (!proyecto) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">Proyecto no encontrado</p>
        <Link to="/projects" className="text-blue-600 hover:underline">Volver a proyectos</Link>
      </div>
    )
  }

  function openNewLink() {
    setLinkForm({ nombre: '', url: '', tipo: 'sheet' })
    setEditingLink(null)
    setShowLinkModal(true)
  }

  function openEditLink(link: ProjectLink) {
    setLinkForm({ nombre: link.nombre, url: link.url, tipo: link.tipo })
    setEditingLink(link)
    setShowLinkModal(true)
  }

  async function handleLinkSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!linkForm.nombre.trim() || !linkForm.url.trim() || !id || saving) return
    setSaving(true)
    try {
      if (editingLink) {
        await editLink(editingLink.id, linkForm)
        await loadLinks(id)
      } else {
        await addLink({ ...linkForm, proyecto_id: id, orden: links.length + 1 })
      }
      setShowLinkModal(false)
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteProject() {
    if (!proyecto) return
    if (confirm('Estas seguro de eliminar este proyecto y todos sus enlaces?')) {
      await removeProyecto(proyecto.id)
      navigate('/projects')
    }
  }

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm">
        <ArrowLeft size={16} /> Volver a proyectos
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{proyecto.nombre}</h1>
            <p className="text-gray-500">{proyecto.descripcion}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleDeleteProject} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
              <Trash2 size={18} />
            </button>
          </div>
        </div>
        {proyecto.github_url && (
          <a
            href={proyecto.github_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-800 transition-colors"
          >
            <Github size={18} /> Abrir GitHub
          </a>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Enlaces del proyecto</h2>
          <button
            onClick={openNewLink}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} /> Nuevo enlace
          </button>
        </div>

        {links.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-gray-400 mb-2">No hay enlaces aun</p>
            <button onClick={openNewLink} className="text-blue-600 hover:underline text-sm">Agregar el primer enlace</button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {links.map(link => {
              const Icon = tipoIcons[link.tipo] || Globe
              const colors = tipoColors[link.tipo] || tipoColors.otro
              return (
                <div key={link.id} className="flex items-center justify-between p-4 hover:bg-gray-50 group">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2 rounded-lg ${colors}`}>
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">{link.nombre}</p>
                      <p className="text-xs text-gray-400 truncate">{link.url}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${colors}`}>
                      {link.tipo.charAt(0).toUpperCase() + link.tipo.slice(1)}
                    </span>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-blue-50 text-gray-400 hover:text-blue-600">
                      <ExternalLink size={16} />
                    </a>
                    <button onClick={() => openEditLink(link)} className="p-1.5 rounded hover:bg-gray-100 text-gray-400 opacity-0 group-hover:opacity-100">
                      <Edit3 size={16} />
                    </button>
                    <button
                      onClick={async () => { if (id) await removeLink(link.id, id) }}
                      className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100"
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

      <Modal isOpen={showLinkModal} onClose={() => setShowLinkModal(false)} title={editingLink ? 'Editar enlace' : 'Agregar nuevo enlace'}>
        <form onSubmit={handleLinkSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input
              type="text"
              value={linkForm.nombre}
              onChange={e => setLinkForm({ ...linkForm, nombre: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              placeholder="Nombre del enlace"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL *</label>
            <input
              type="url"
              value={linkForm.url}
              onChange={e => setLinkForm({ ...linkForm, url: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              placeholder="https://docs.google.com/..."
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <div className="flex gap-2">
              {(['sheet', 'drive', 'docs', 'otro'] as const).map(tipo => {
                const TIcon = tipoIcons[tipo]
                return (
                  <button
                    key={tipo}
                    type="button"
                    onClick={() => setLinkForm({ ...linkForm, tipo })}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                      linkForm.tipo === tipo ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <TIcon size={16} />
                    {tipo.charAt(0).toUpperCase() + tipo.slice(1)}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowLinkModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 size={16} className="animate-spin" />}
              {editingLink ? 'Guardar cambios' : 'Guardar enlace'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
