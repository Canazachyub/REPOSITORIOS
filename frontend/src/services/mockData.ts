import type { Proyecto, ProjectLink, Categoria, Bookmark } from '../types'

export const mockProyectos: Proyecto[] = [
  {
    id: 'P1',
    nombre: 'SimulaUNA',
    descripcion: 'Sistema de simulacion de examenes para UNA Puno',
    github_url: 'https://github.com/yubert/simulauna',
    created_at: '2025-01-15T10:30:00Z',
    updated_at: '2025-01-20T15:45:00Z',
  },
  {
    id: 'P2',
    nombre: 'AccreditApp',
    descripcion: 'App de acreditacion SINEACE',
    github_url: 'https://github.com/yubert/accredit',
    created_at: '2025-01-10T08:00:00Z',
    updated_at: '2025-01-25T12:00:00Z',
  },
  {
    id: 'P3',
    nombre: 'TimestampCam',
    descripcion: 'Camara con marca de agua y timestamp',
    github_url: 'https://github.com/yubert/timestampcam',
    created_at: '2025-01-05T09:00:00Z',
    updated_at: '2025-01-22T11:30:00Z',
  },
]

export const mockLinks: ProjectLink[] = [
  { id: 'L1', proyecto_id: 'P1', tipo: 'sheet', nombre: 'Base de preguntas', url: 'https://docs.google.com/spreadsheets/d/abc123', orden: 1 },
  { id: 'L2', proyecto_id: 'P1', tipo: 'sheet', nombre: 'Reportes de simulacros', url: 'https://docs.google.com/spreadsheets/d/def456', orden: 2 },
  { id: 'L3', proyecto_id: 'P1', tipo: 'drive', nombre: 'Assets y recursos', url: 'https://drive.google.com/drive/folders/xyz', orden: 3 },
  { id: 'L4', proyecto_id: 'P1', tipo: 'docs', nombre: 'Documentacion tecnica', url: 'https://docs.google.com/document/d/doc123', orden: 4 },
  { id: 'L5', proyecto_id: 'P2', tipo: 'sheet', nombre: 'Estandares SINEACE', url: 'https://docs.google.com/spreadsheets/d/ghi789', orden: 1 },
  { id: 'L6', proyecto_id: 'P2', tipo: 'sheet', nombre: 'Evidencias por estandar', url: 'https://docs.google.com/spreadsheets/d/evid123', orden: 2 },
  { id: 'L7', proyecto_id: 'P2', tipo: 'drive', nombre: 'Carpeta evidencias', url: 'https://drive.google.com/drive/folders/evid', orden: 3 },
  { id: 'L8', proyecto_id: 'P2', tipo: 'docs', nombre: 'Plan de mejora', url: 'https://docs.google.com/document/d/plan123', orden: 4 },
  { id: 'L9', proyecto_id: 'P2', tipo: 'sheet', nombre: 'Cronograma', url: 'https://docs.google.com/spreadsheets/d/cron123', orden: 5 },
  { id: 'L10', proyecto_id: 'P3', tipo: 'sheet', nombre: 'Registro de pruebas', url: 'https://docs.google.com/spreadsheets/d/test123', orden: 1 },
  { id: 'L11', proyecto_id: 'P3', tipo: 'drive', nombre: 'Capturas de pantalla', url: 'https://drive.google.com/drive/folders/caps', orden: 2 },
  { id: 'L12', proyecto_id: 'P3', tipo: 'docs', nombre: 'Manual de usuario', url: 'https://docs.google.com/document/d/manual123', orden: 3 },
]

export const mockCategorias: Categoria[] = [
  { id: 'C1', nombre: 'Programacion', icono: 'code', color: '#3B82F6', orden: 1 },
  { id: 'C2', nombre: 'IA/ML', icono: 'bot', color: '#8B5CF6', orden: 2 },
  { id: 'C3', nombre: 'Drive', icono: 'folder', color: '#10B981', orden: 3 },
  { id: 'C4', nombre: 'Documentacion', icono: 'file-text', color: '#F59E0B', orden: 4 },
  { id: 'C5', nombre: 'Herramientas', icono: 'wrench', color: '#EF4444', orden: 5 },
]

export const mockBookmarks: Bookmark[] = [
  { id: 'B1', categoria_id: 'C1', nombre: 'React Docs', url: 'https://react.dev', descripcion: 'Documentacion oficial de React', tags: 'react,frontend', favorito: true, created_at: '2025-01-10T10:00:00Z' },
  { id: 'B2', categoria_id: 'C1', nombre: 'TypeScript Handbook', url: 'https://typescriptlang.org/docs', descripcion: 'Guia oficial de TypeScript', tags: 'typescript,docs', favorito: true, created_at: '2025-01-11T10:00:00Z' },
  { id: 'B3', categoria_id: 'C1', nombre: 'Tailwind CSS', url: 'https://tailwindcss.com', descripcion: 'Framework CSS utility-first', tags: 'css,utility', favorito: false, created_at: '2025-01-12T10:00:00Z' },
  { id: 'B4', categoria_id: 'C1', nombre: 'Apps Script Reference', url: 'https://developers.google.com/apps-script', descripcion: 'Referencia de Google Apps Script', tags: 'google,backend', favorito: false, created_at: '2025-01-13T10:00:00Z' },
  { id: 'B5', categoria_id: 'C2', nombre: 'Claude AI', url: 'https://claude.ai', descripcion: 'Asistente IA de Anthropic', tags: 'ai,assistant', favorito: true, created_at: '2025-01-12T10:00:00Z' },
  { id: 'B6', categoria_id: 'C2', nombre: 'ChatGPT', url: 'https://chat.openai.com', descripcion: 'Chat de OpenAI', tags: 'ai,openai', favorito: true, created_at: '2025-01-13T10:00:00Z' },
  { id: 'B7', categoria_id: 'C2', nombre: 'Gemini', url: 'https://gemini.google.com', descripcion: 'IA de Google', tags: 'ai,google', favorito: false, created_at: '2025-01-14T10:00:00Z' },
  { id: 'B8', categoria_id: 'C2', nombre: 'Hugging Face', url: 'https://huggingface.co', descripcion: 'Hub de modelos ML', tags: 'models,hub', favorito: false, created_at: '2025-01-15T10:00:00Z' },
  { id: 'B9', categoria_id: 'C3', nombre: 'Carpeta SINEACE 2025', url: 'https://drive.google.com/drive/folders/sineace2025', descripcion: 'Evidencias 2025', tags: 'sineace,una,evidencias', favorito: false, created_at: '2025-01-15T10:00:00Z' },
  { id: 'B10', categoria_id: 'C3', nombre: 'Carpeta Proyectos', url: 'https://drive.google.com/drive/folders/proyectos', descripcion: 'Proyectos generales', tags: 'proyectos,general', favorito: true, created_at: '2025-01-16T10:00:00Z' },
  { id: 'B11', categoria_id: 'C4', nombre: 'Plantilla matriz SINEACE', url: 'https://docs.google.com/spreadsheets/d/matriz', descripcion: 'Plantilla de la matriz SINEACE', tags: 'sineace,plantilla', favorito: false, created_at: '2025-01-17T10:00:00Z' },
  { id: 'B12', categoria_id: 'C4', nombre: 'Guia de estandares 2024', url: 'https://sineace.gob.pe/guia-estandares', descripcion: 'Guia oficial de estandares', tags: 'sineace,guia,oficial', favorito: false, created_at: '2025-01-18T10:00:00Z' },
  { id: 'B13', categoria_id: 'C5', nombre: 'Figma', url: 'https://figma.com', descripcion: 'Herramienta de diseno', tags: 'design,ui', favorito: true, created_at: '2025-01-19T10:00:00Z' },
  { id: 'B14', categoria_id: 'C5', nombre: 'Notion', url: 'https://notion.so', descripcion: 'Notas y organizacion', tags: 'notes,organization', favorito: false, created_at: '2025-01-20T10:00:00Z' },
]
