import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Github, FolderGit2, Trash2, Edit3, Loader2, RefreshCw } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/common/Modal'
import type { Proyecto } from '../types'

export default function ProjectsPage() {
  const { state, addProyecto, editProyecto, removeProyecto, syncGitHub } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [editingProject, setEditingProject] = useState<Proyecto | null>(null)
  const [form, setForm] = useState({ nombre: '', descripcion: '', github_url: '' })
  const [saving, setSaving] = useState(false)

  function openNew() {
    setForm({ nombre: '', descripcion: '', github_url: '' })
    setEditingProject(null)
    setShowModal(true)
  }

  function openEdit(p: Proyecto) {
    setForm({ nombre: p.nombre, descripcion: p.descripcion, github_url: p.github_url })
    setEditingProject(p)
    setShowModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.nombre.trim() || saving) return
    setSaving(true)
    try {
      if (editingProject) {
        await editProyecto(editingProject.id, form)
      } else {
        await addProyecto(form)
      }
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (confirm('Estas seguro de eliminar este proyecto y todos sus enlaces?')) {
      await removeProyecto(id)
    }
  }

  if (state.loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FolderGit2 size={28} className="text-blue-600" />
          Proyectos
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={syncGitHub}
            disabled={state.syncing}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw size={16} className={state.syncing ? 'animate-spin' : ''} />
            {state.syncing ? 'Sincronizando...' : 'Sync GitHub'}
          </button>
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} /> Nuevo proyecto
          </button>
        </div>
      </div>

      {state.proyectos.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <p className="text-gray-400 mb-2">No hay proyectos aun</p>
          <button onClick={openNew} className="text-blue-600 hover:underline text-sm">Crear el primero</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.proyectos.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{p.nombre}</h3>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(p)} className="p-1 rounded hover:bg-gray-100 text-gray-400">
                    <Edit3 size={16} />
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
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
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingProject ? 'Editar proyecto' : 'Nuevo proyecto'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input
              type="text"
              value={form.nombre}
              onChange={e => setForm({ ...form, nombre: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              placeholder="Nombre del proyecto"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripcion</label>
            <textarea
              value={form.descripcion}
              onChange={e => setForm({ ...form, descripcion: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              placeholder="Descripcion del proyecto"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">GitHub URL</label>
            <input
              type="url"
              value={form.github_url}
              onChange={e => setForm({ ...form, github_url: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              placeholder="https://github.com/user/repo"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 size={16} className="animate-spin" />}
              {editingProject ? 'Guardar cambios' : 'Crear proyecto'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
