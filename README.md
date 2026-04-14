# Sistema de Gestión de Empleados

Aplicación web full stack para la gestión de empleados con Angular y Node.js.

## Arquitectura

- **Frontend**: Angular 17+ con Material Design
- **Backend**: Node.js + Express + MySQL
- **Autenticación**: JWT
- **Base de Datos**: MySQL
- **Diseño**: Material Design responsivo

## Estructura del Proyecto

```
employee-management-system/
|-- backend/                 # API RESTful con Node.js
|   |-- src/
|   |   |-- controllers/     # Lógica de negocio
|   |   |-- models/         # Modelos de datos
|   |   |-- routes/         # Endpoints API
|   |   |-- middleware/     # Middleware JWT y validación
|   |   |-- utils/          # Utilidades
|   |   |-- config/         # Configuración DB
|   |   `-- app.js          # App principal
|   `-- package.json
|-- frontend/               # Aplicación Angular
|   |-- src/
|   |   |-- app/
|   |   |   |-- components/ # Componentes reutilizables
|   |   |   |-- pages/      # Páginas principales
|   |   |   |-- services/   # Servicios API
|   |   |   |-- guards/     # Guards de ruta
|   |   |   |-- models/     # Modelos TypeScript
|   |   |   `-- app.module.ts
|   |   `-- assets/
|   `-- package.json
`-- database/               # Scripts SQL
    `-- schema.sql
```

## Funcionalidades

- Autenticación de usuarios (Login/Logout)
- CRUD completo de empleados
- Gestión de tareas asignadas
- Dashboard con gráficos estadísticos
- Diseño responsivo y profesional
- APIs RESTful seguras

## Instalación

### Backend
```bash
cd backend
npm install
npm start
```

### Frontend
```bash
cd frontend
npm install
ng serve
```

### Base de Datos
```bash
mysql -u root -p < database/schema.sql
```

## Tecnologías

- **Backend**: Node.js, Express, MySQL2, JWT, bcrypt, cors
- **Frontend**: Angular 17+, Angular Material, Chart.js, RxJS
- **Database**: MySQL 8.0+
- **DevTools**: TypeScript, ESLint, Prettier
