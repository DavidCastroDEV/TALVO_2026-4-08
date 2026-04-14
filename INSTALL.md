# Guía de Instalación - Sistema de Gestión de Empleados

## Requisitos Previos

### Backend (Node.js)
- Node.js 18+ 
- MySQL 8.0+
- npm 9+

### Frontend (Angular)
- Node.js 18+
- Angular CLI 17+
- npm 9+

## Instalación Paso a Paso

### 1. Configurar Base de Datos MySQL

```bash
# Iniciar MySQL (Windows)
net start mysql

# Acceder a MySQL
mysql -u root -p

# Crear base de datos (el script lo hace automáticamente)
mysql -u root -p < database/schema.sql
```

### 2. Instalar Backend

```bash
# Navegar al directorio del backend
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Editar .env con tu configuración:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_mysql
DB_NAME=employee_management
JWT_SECRET=tu_secreto_jwt_aqui
PORT=3000
```

### 3. Iniciar Backend

```bash
# Modo desarrollo
npm run dev

# Modo producción
npm start
```

El backend estará disponible en: `http://localhost:3000`

### 4. Instalar Frontend

```bash
# Navegar al directorio del frontend
cd frontend

# Instalar dependencias
npm install

# Instalar dependencias adicionales necesarias
npm install jwt-decode @angular/material @angular/cdk @angular/animations ng2-charts chart.js
```

### 5. Iniciar Frontend

```bash
# Servidor de desarrollo
ng serve

# O con configuración específica
ng serve --host 0.0.0.0 --port 4200
```

El frontend estará disponible en: `http://localhost:4200`

## Configuración Adicional

### Configuración de CORS

El backend está configurado para aceptar peticiones desde `http://localhost:4200`. Si usas otro puerto, actualiza la configuración en `backend/src/app.js`.

### Configuración de Material Design

El frontend ya incluye Material Design. Los temas están configurados en `frontend/angular.json`.

## Usuarios de Demostración

### Usuario Administrador
- **Usuario**: admin
- **Contraseña**: admin123
- **Rol**: Administrador (acceso completo)

## Verificación de Instalación

### 1. Verificar Backend
```bash
# Test de salud del API
curl http://localhost:3000/api/health
```

### 2. Verificar Frontend
Abre `http://localhost:4200` en tu navegador y deberías ver la página de login.

### 3. Probar Login
Usa las credenciales de demostración para verificar que todo funciona correctamente.

## Estructura del Proyecto

```
employee-management-system/
|
|-- backend/                 # API Node.js
|   |-- src/
|   |   |-- controllers/     # Controladores
|   |   |-- models/         # Modelos de datos
|   |   |-- routes/         # Rutas API
|   |   |-- middleware/     # Middleware
|   |   |-- config/         # Configuración
|   |   `-- app.js          # App principal
|   |-- package.json
|   `-- .env.example
|
|-- frontend/               # App Angular
|   |-- src/
|   |   |-- app/
|   |   |   |-- components/ # Componentes
|   |   |   |-- pages/      # Páginas
|   |   |   |-- services/   # Servicios
|   |   |   |-- guards/     # Guards
|   |   |   `-- models/     # Modelos
|   |   `-- assets/
|   |-- package.json
|   `-- angular.json
|
`-- database/               # Scripts SQL
    `-- schema.sql
```

## Funcionalidades Implementadas

### Backend
- **Autenticación JWT**: Login/logout con tokens seguros
- **APIs RESTful**: CRUD completo para empleados y tareas
- **Base de Datos MySQL**: Modelos relacionales con índices
- **Middleware de Seguridad**: Rate limiting, CORS, helmet
- **Validaciones**: Joi para validación de datos

### Frontend
- **Material Design**: UI moderna y responsiva
- **Angular 17+**: Últimas características de Angular
- **Routing**: Navegación con guards de autenticación
- **Servicios API**: Comunicación con backend
- **Diseño Responsivo**: Adaptado para móviles y desktop

## Solución de Problemas Comunes

### Problema: "Cannot connect to MySQL"
**Solución**: Verifica que MySQL esté corriendo y que las credenciales en `.env` sean correctas.

### Problema: "Module not found" en frontend
**Solución**: Ejecuta `npm install` en el directorio `frontend`.

### Problema: Error de CORS
**Solución**: Verifica que el puerto del frontend esté configurado en `backend/src/app.js`.

### Problema: Token JWT inválido
**Solución**: Limpia el localStorage del navegador y vuelve a iniciar sesión.

## Desarrollo Adicional

### Agregar Nuevas APIs
1. Crea el modelo en `backend/src/models/`
2. Crea el controlador en `backend/src/controllers/`
3. Define las rutas en `backend/src/routes/`
4. Agrega el servicio en `frontend/src/services/`

### Agregar Nuevas Páginas
1. Crea el componente en `frontend/src/app/pages/`
2. Agrega la ruta en `frontend/src/app/app.routes.ts`
3. Actualiza la navegación si es necesario

## Producción

### Backend Producción
```bash
# Instalar PM2 para gestión de procesos
npm install -g pm2

# Iniciar aplicación en producción
pm2 start backend/src/app.js --name employee-api

# Ver logs
pm2 logs employee-api
```

### Frontend Producción
```bash
# Construir para producción
ng build

# Los archivos estarán en dist/employee-management/
```

## Soporte

Si encuentras problemas durante la instalación, verifica:
1. Que todos los requisitos previos estén instalados
2. Que las versiones sean compatibles
3. Que la configuración de la base de datos sea correcta
4. Que no haya conflictos de puertos

Para más ayuda, revisa los logs de la consola tanto del backend como del frontend.
