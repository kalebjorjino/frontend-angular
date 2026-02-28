# 🚗 Escuela de Conductores — Frontend Angular 20

Aplicación **Angular 20 + Angular Material** que consume la API REST del punto 4
(`escuela-conductores-api` Spring Boot 3.2 en `http://localhost:8080`).

---

## Requisitos previos

| Herramienta | Versión mínima |
|-------------|----------------|
| Node.js     | 20.x           |
| npm         | 10.x           |
| Angular CLI | 20.x           |
| API backend | corriendo en `http://localhost:8080` |

```bash
# Instalar Angular CLI globalmente (si no lo tienes)
npm install -g @angular/cli@20
```

---

## Instalación y ejecución

```bash
# 1. Descomprimir y entrar al directorio
cd escuela-conductores-frontend

# 2. Instalar dependencias
npm install

# 3. Levantar el backend primero (desde escuela-conductores-api)
#    ./mvnw spring-boot:run
#    → escucha en http://localhost:8080

# 4. Iniciar el frontend
npm start
# → abre http://localhost:4200 automáticamente
```

El proxy (`src/proxy.conf.json`) redirige `/api → http://localhost:8080/api`
para evitar CORS en desarrollo.

---

## Credenciales

| Usuario | Contraseña | Rol   |
|---------|-----------|-------|
| admin   | admin123  | ADMIN |

*(Definidas en `SecurityConfig.java` del backend)*

---

## Endpoints de la API consumidos

### Departamentos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET    | `/api/v1/departamentos?page=0&size=200` | Listar paginado |
| GET    | `/api/v1/departamentos/buscar?nombre=X` | Buscar por nombre |
| POST   | `/api/v1/departamentos` | Crear |
| PUT    | `/api/v1/departamentos/{id}` | Actualizar |
| DELETE | `/api/v1/departamentos/{id}` | Eliminar |

### Provincias
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET    | `/api/v1/provincias?page=0&size=500` | Listar paginado |
| GET    | `/api/v1/provincias/buscar?nombre=X` | Buscar por nombre |
| POST   | `/api/v1/provincias` | Crear |
| PUT    | `/api/v1/provincias/{id}` | Actualizar |
| DELETE | `/api/v1/provincias/{id}` | Eliminar |

### Distritos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET    | `/api/v1/distritos?page=0&size=2000` | Listar paginado |
| GET    | `/api/v1/distritos/buscar?nombre=X` | Buscar por nombre |
| POST   | `/api/v1/distritos` | Crear |
| PUT    | `/api/v1/distritos/{id}` | Actualizar |
| DELETE | `/api/v1/distritos/{id}` | Eliminar |

### Escuelas *(HATEOAS — PagedModel)*
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET    | `/api/v1/escuelas?page=0&size=10&sortBy=id&direction=asc` | Listar con HATEOAS |
| GET    | `/api/v1/escuelas/buscar?filtro=X&tipo=1` | Buscar via stored procedure |
| GET    | `/api/v1/escuelas/{id}` | Obtener por ID |
| POST   | `/api/v1/escuelas` | Crear (stored procedure) |
| PUT    | `/api/v1/escuelas/{id}` | Actualizar completo |
| PATCH  | `/api/v1/escuelas/{id}` | Actualizar parcial |
| DELETE | `/api/v1/escuelas/{id}` | Eliminar |

---

## Estructura del proyecto

```
src/
├── app/
│   ├── core/
│   │   ├── guards/         auth.guard.ts
│   │   ├── interceptors/   auth.interceptor.ts  ← añade Authorization: Basic <token>
│   │   ├── models/         models.ts            ← interfaces exactas del API
│   │   └── services/       api.service.ts       ← todos los servicios HTTP
│   ├── features/
│   │   ├── auth/login/     login.component.*
│   │   ├── home/           home.component.ts    ← estadísticas desde API
│   │   ├── escuelas/
│   │   │   ├── list/       escuelas-list.*      ← búsqueda estándar + rápida + paginación
│   │   │   └── dialog/     escuela-dialog.*     ← CRUD con validaciones personalizadas
│   │   ├── departamentos/list/
│   │   ├── provincias/list/
│   │   └── distritos/list/
│   └── shared/
│       ├── layout/         layout.component.*   ← toolbar + sidenav
│       └── confirm-dialog/ confirm-dialog.*
├── environments/
│   ├── environment.ts      apiUrl: '/api/v1'
│   └── environment.prod.ts
├── proxy.conf.json         /api → http://localhost:8080
├── styles.scss             Angular Material tema rojo
└── index.html
```

---

## Funcionalidades

### 🔐 Autenticación
- Login con validaciones reactivas
- `AuthGuard` — bloquea rutas privadas
- `HTTP Interceptor` — inyecta `Authorization: Basic <base64>` automáticamente en cada petición

### 🏫 Escuelas de conductores
- **Búsqueda estándar**: Departamento → Provincia → Distrito (selects en cascada)
- **Búsqueda rápida**: por nombre/RUC vía procedimiento almacenado
- Tabla paginada con MatPaginator (conectada a Spring Data paginación)
- HATEOAS: desempaquetado de `_embedded.escuelaReponseDTO_List`
- CRUD completo: crear (stored procedure), editar, eliminar
- Validaciones: RUC 11 dígitos, email válido, campos obligatorios
- Exportar CSV con BOM UTF-8
- `ngx-toastr` para notificaciones de operaciones

### 📍 Departamentos / Provincias / Distritos
- CRUD completo con diálogos Angular Material
- Búsqueda local en tiempo real
