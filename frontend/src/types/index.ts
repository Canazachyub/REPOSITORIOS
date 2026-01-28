export interface Proyecto {
  id: string
  nombre: string
  descripcion: string
  github_url: string
  created_at: string
  updated_at: string
}

export interface ProjectLink {
  id: string
  proyecto_id: string
  tipo: 'sheet' | 'drive' | 'docs' | 'otro'
  nombre: string
  url: string
  orden: number
}

export interface Categoria {
  id: string
  nombre: string
  icono: string
  color: string
  orden: number
}

export interface Bookmark {
  id: string
  categoria_id: string
  nombre: string
  url: string
  descripcion: string
  tags: string
  favorito: boolean
  created_at: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  error?: string
}
