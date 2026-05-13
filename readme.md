# LinkHub - Organizador de Enlaces y Proyectos

Aplicacion web para organizar proyectos, enlaces y bookmarks. Sincroniza automaticamente repositorios de GitHub.

---

## Arquitectura

```
Frontend (React + TS + Vite)  -->  Backend (Google Apps Script)  -->  Google Sheets (DB)
```

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, lucide-react
- **Backend:** Google Apps Script (REST API via doGet/doPost)
- **Base de datos:** Google Sheets (`1HRcLDijPdyd2p9-KaFHIHK_bE_yQF00Ovne0AAIa3TI`)
- **GitHub Sync:** Sincronizacion manual de repos de `Canazachyub` (publicos + privados con token)

---

## Estructura del Proyecto

```
ORGANIZADOR/
├── backend/                      # Google Apps Script
│   ├── Code.gs                   # Router principal (doGet/doPost)
│   ├── Proyectos.gs              # CRUD proyectos
│   ├── Links.gs                  # CRUD links de proyecto
│   ├── Categorias.gs             # CRUD categorias
│   ├── Bookmarks.gs              # CRUD bookmarks
│   ├── Search.gs                 # Busqueda global + estadisticas
│   ├── GitHub.gs                 # Sincronizacion con GitHub API
│   ├── Utils.gs                  # Helpers (getSheet, generateId, sheetToArray)
│   └── appsscript.json           # Configuracion y scopes OAuth
│
├── frontend/
│   ├── src/
│   │   ├── types/index.ts        # Interfaces TypeScript
│   │   ├── services/api.ts       # Capa de API (fetch al backend)
│   │   ├── context/AppContext.tsx # Estado global (useReducer)
│   │   ├── pages/
│   │   │   ├── DashboardPage.tsx  # Dashboard con stats y accesos rapidos
│   │   │   ├── ProjectsPage.tsx   # Lista de proyectos
│   │   │   ├── ProjectDetailPage.tsx # Detalle de proyecto + links
│   │   │   ├── BookmarksPage.tsx  # Bookmarks por categoria
│   │   │   └── SearchPage.tsx     # Busqueda global
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Modal.tsx      # Modal reutilizable
│   │   │   │   └── SearchBar.tsx  # Barra de busqueda (Ctrl+K)
│   │   │   └── layout/
│   │   │       └── Navbar.tsx     # Navegacion principal
│   │   ├── App.tsx                # Router de rutas
│   │   └── main.tsx               # Entry point
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
│
└── readme.md
```

---

## Modelo de Datos (Google Sheets)

### Hoja: `proyectos`
| Campo | Tipo | Descripcion |
|-------|------|-------------|
| id | string | ID unico (ej: Pm1abc2d) |
| nombre | string | Nombre del proyecto |
| descripcion | string | Descripcion |
| github_url | string | URL del repo en GitHub |
| created_at | string | Fecha de creacion (ISO) |
| updated_at | string | Fecha de actualizacion (ISO) |

### Hoja: `links`
| Campo | Tipo | Descripcion |
|-------|------|-------------|
| id | string | ID unico |
| proyecto_id | string | FK al proyecto |
| tipo | string | sheet, drive, docs, otro |
| nombre | string | Nombre del enlace |
| url | string | URL del recurso |
| orden | number | Orden de visualizacion |

### Hoja: `categorias`
| Campo | Tipo | Descripcion |
|-------|------|-------------|
| id | string | ID unico |
| nombre | string | Nombre de la categoria |
| icono | string | Nombre del icono |
| color | string | Color hex |
| orden | number | Orden de visualizacion |

### Hoja: `bookmarks`
| Campo | Tipo | Descripcion |
|-------|------|-------------|
| id | string | ID unico |
| categoria_id | string | FK a la categoria |
| nombre | string | Nombre del bookmark |
| url | string | URL |
| descripcion | string | Descripcion |
| tags | string | Tags separados por coma |
| favorito | boolean | Marcado como favorito |
| created_at | string | Fecha de creacion (ISO) |

---

## API

Todas las llamadas usan un unico endpoint con el parametro `action`:

```
BASE_URL: https://script.google.com/macros/s/{DEPLOY_ID}/exec
```

### Proyectos
| Action | Metodo | Params | Descripcion |
|--------|--------|--------|-------------|
| `getProyectos` | GET | - | Lista todos los proyectos |
| `getProyecto` | GET | `id` | Proyecto por ID (incluye links) |
| `createProyecto` | POST | body | Crear proyecto |
| `updateProyecto` | POST | `id` + body | Actualizar proyecto |
| `deleteProyecto` | POST | `id` | Eliminar proyecto y sus links |

### Links
| Action | Metodo | Params | Descripcion |
|--------|--------|--------|-------------|
| `getLinksByProyecto` | GET | `id` | Links de un proyecto |
| `createLink` | POST | body | Crear link |
| `updateLink` | POST | `id` + body | Actualizar link |
| `deleteLink` | POST | `id` | Eliminar link |

### Categorias
| Action | Metodo | Params | Descripcion |
|--------|--------|--------|-------------|
| `getCategorias` | GET | - | Lista categorias |
| `createCategoria` | POST | body | Crear categoria |
| `updateCategoria` | POST | `id` + body | Actualizar categoria |
| `deleteCategoria` | POST | `id` | Eliminar categoria y bookmarks |

### Bookmarks
| Action | Metodo | Params | Descripcion |
|--------|--------|--------|-------------|
| `getBookmarks` | GET | - | Lista todos los bookmarks |
| `getBookmarksByCategoria` | GET | `id` | Bookmarks de una categoria |
| `createBookmark` | POST | body | Crear bookmark |
| `updateBookmark` | POST | `id` + body | Actualizar bookmark |
| `deleteBookmark` | POST | `id` | Eliminar bookmark |

### Otros
| Action | Metodo | Params | Descripcion |
|--------|--------|--------|-------------|
| `search` | GET | `q` | Busqueda global en proyectos y bookmarks |
| `getStats` | GET | - | Estadisticas del dashboard |
| `syncGitHub` | GET | - | Sincronizar repos de GitHub |
| `setup` | GET | - | Crear hojas con encabezados |

### Formato de respuesta

```json
{
  "success": true,
  "data": { ... }
}
```

```json
{
  "success": false,
  "error": "Mensaje de error"
}
```

---

## GitHub Sync

Sincroniza repositorios de `github.com/Canazachyub` contra la hoja `proyectos`:

- **Trigger:** Solo manual con el boton "Sync GitHub" (no se ejecuta al cargar para no agotar el rate limit)
- **Logica:** Solo agrega repos nuevos (compara `html_url` con `github_url` existentes)
- **Resultado:** Muestra notificacion con cantidad de repos sincronizados
- **Con token:** Usa `/user/repos?affiliation=owner` → incluye repos privados (actualmente 41 repos)
- **Sin token:** Usa `/users/Canazachyub/repos` → solo repos publicos

### Configurar token de GitHub

El token se guarda como propiedad del script (nunca en el codigo):

1. Abrir el proyecto en [script.google.com](https://script.google.com)
2. Configuracion (engranaje) → **Propiedades del script**
3. Agregar propiedad: `GITHUB_TOKEN` = token con scope `repo`
4. El token debe empezar con `ghp_`

> Sin token la API de GitHub limita a 60 requests/hora. Con token sube a 5000/hora.

---

## Setup

### Frontend

```bash
cd frontend
npm install
npm run dev        # Desarrollo (localhost:5173)
npm run build      # Build para produccion
```

### Backend

1. Crear un proyecto en [Google Apps Script](https://script.google.com)
2. Copiar los archivos `.gs` del directorio `backend/`
3. Copiar `appsscript.json` (activar "Mostrar archivo de manifiesto" en configuracion)
4. Ejecutar la accion `setup` para crear las hojas en el Google Sheet
5. Deployar como Web App (acceso: "Cualquier persona")
6. Copiar la URL del deploy y actualizar `BASE_URL` en `frontend/src/services/api.ts`

**URLs actuales del proyecto:**
- Deploy de Apps Script: `https://script.google.com/macros/s/AKfycbyAhhaDY4XSygfHXmLm1h1eJG194iS10zPtNSJHFfV2ob28yaAfSIs3SSP5-H-hyzWh/exec`
- Google Sheet: `https://docs.google.com/spreadsheets/d/1HRcLDijPdyd2p9-KaFHIHK_bE_yQF00Ovne0AAIa3TI`
- App en produccion: `https://canazachyub.github.io/REPOSITORIOS`

**Al actualizar el codigo del backend**, siempre redesplegar en Apps Script con una **nueva version** (no la misma), de lo contrario los cambios no tienen efecto.

### Scopes requeridos (appsscript.json)

```json
{
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/script.external_request"
  ]
}
```

- `spreadsheets` - Lectura/escritura en Google Sheets
- `script.external_request` - Llamadas a GitHub API (UrlFetchApp)

---

## Paginas

| Ruta | Pagina | Descripcion |
|------|--------|-------------|
| `/` | Dashboard | Stats, accesos rapidos (favoritos), proyectos recientes |
| `/projects` | Proyectos | Grid de proyectos, crear/editar/eliminar, sync GitHub |
| `/projects/:id` | Detalle | Info del proyecto, lista de links, crear/editar/eliminar links |
| `/bookmarks` | Bookmarks | Sidebar de categorias, grid de bookmarks, favoritos, tags |
| `/search` | Busqueda | Resultados globales en proyectos y bookmarks |

---

## Tech Stack

| Capa | Tecnologia |
|------|-----------|
| Frontend | React 19, TypeScript, Vite |
| Estilos | Tailwind CSS v4 |
| Routing | React Router DOM |
| Iconos | lucide-react |
| Estado | Context API + useReducer |
| Backend | Google Apps Script |
| Base de datos | Google Sheets |
| API externa | GitHub REST API |
| Deploy frontend | GitHub Pages (CI via `.github/workflows/deploy.yml`) |
