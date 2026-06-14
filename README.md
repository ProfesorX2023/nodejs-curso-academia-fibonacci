# Node.js Curso Completo - Academia Fibonacci
## 60 Algoritmos + 12 Proyectos (1 por capitulo)

Este paquete contiene material practico para los 12 capitulos del curso de Node.js de la Academia Fibonacci.

---

## Estructura del Curso

| Capitulo | Tema | Algoritmos | Proyecto |
|----------|------|------------|----------|
| 01 | Fundamentos de Node.js | 5 algoritmos | NodeCLI Toolkit |
| 02 | Express.js desde Cero | 5 algoritmos | AcademiaAPI |
| 03 | REST API: CRUD Completo | 5 algoritmos | GeekShop API |
| 04 | Base de Datos con MySQL | 5 algoritmos | BibliotecaAPI |
| 05 | Autenticacion con JWT | 5 algoritmos | AuthSystem |
| 06 | Subida de Archivos y Validaciones | 5 algoritmos | MediaHub API |
| 07 | Frontend con HTML, CSS y JavaScript | 5 algoritmos | TaskManager Frontend |
| 08 | Introduccion a React | 5 algoritmos | ReactShop Components |
| 09 | React Router y Context API | 5 algoritmos | Admin Dashboard |
| 10 | Proyecto Fullstack: Backend | 5 algoritmos | EcommerceAPI |
| 11 | Proyecto Fullstack: Frontend | 5 algoritmos | ShopReact E-Commerce |
| 12 | Deploy en Produccion | 5 algoritmos | FibonacciDeploy |

**Total: 60 algoritmos + 12 proyectos completos**

---

## Como usar este material

### Requisitos previos
- Node.js 18+ instalado
- MySQL 8.0+
- npm o yarn

### Instalacion por capitulo
```bash
cd Capitulo_XX/Algoritmos
npm init -y
npm install express mysql2 bcryptjs jsonwebtoken multer express-validator cors dotenv
node algoritmo_01_xxx.js
```

### Ejecutar proyectos
```bash
cd Capitulo_XX/Proyecto
npm install
npm start
```

---

## Contenido por Capitulo

### Capitulo 1: Fundamentos de Node.js
- Algoritmos: Hola Node, Modulo matematico, Info del sistema, Event Loop, File System
- Proyecto: NodeCLI Toolkit - Utilidad de linea de comandos

### Capitulo 2: Express.js desde Cero
- Algoritmos: Servidor basico, Rutas y metodos HTTP, Parametros y query, Middlewares, Router modular
- Proyecto: AcademiaAPI - API de gestion academica

### Capitulo 3: REST API: CRUD Completo
- Algoritmos: Formato estandar de respuesta, Controladores, Validacion basica, Manejo de errores, Paginacion
- Proyecto: GeekShop API - API REST profesional para tienda

### Capitulo 4: Base de Datos con MySQL
- Algoritmos: Pool de conexiones, CRUD MySQL, Queries parametrizadas, Transacciones, Relaciones JOIN
- Proyecto: BibliotecaAPI - API con MySQL para gestion de biblioteca

### Capitulo 5: Autenticacion con JWT
- Algoritmos: JWT basico, bcrypt, Registro/Login, Middleware de roles, Refresh tokens
- Proyecto: AuthSystem - Sistema completo de autenticacion con roles

### Capitulo 6: Subida de Archivos y Validaciones
- Algoritmos: Multer basico, express-validator, Manejo de errores global, Archivos estaticos, Upload + validacion combinado
- Proyecto: MediaHub API - Plataforma de gestion multimedia

### Capitulo 7: Frontend con HTML, CSS y JavaScript
- Algoritmos: Fetch API, Formulario controlado, CRUD frontend, CORS, Estilos CSS modernos
- Proyecto: TaskManager - Aplicacion completa de gestion de tareas

### Capitulo 8: Introduccion a React
- Algoritmos: Componentes funcionales, useState, useEffect, Listas y keys, Consumir API
- Proyecto: ReactShop - Tienda online con React

### Capitulo 9: React Router y Context API
- Algoritmos: Router basico, Context API, Rutas protegidas, Axios interceptores, Login formulario
- Proyecto: Admin Dashboard - Panel de administracion con auth

### Capitulo 10: Proyecto Fullstack: Backend
- Algoritmos: MVC completo, API documentada, Seeds MySQL, Testing con Jest, Configuracion ENV
- Proyecto: EcommerceAPI - Backend completo para tienda online

### Capitulo 11: Proyecto Fullstack: Frontend
- Algoritmos: Custom hooks, Context tema, CRUD con hooks, Pagina de producto, Carrito con Context
- Proyecto: ShopReact - Frontend E-Commerce completo

### Capitulo 12: Deploy en Produccion
- Algoritmos: Docker/Docker Compose, Nginx config, PM2 config, Scripts de deploy, Monitoreo y checklist
- Proyecto: FibonacciDeploy - Configuracion completa de produccion

---

## Notas importantes

- Los algoritmos son independientes entre si, se pueden ejecutar individualmente
- Los proyectos de los capitulos 1-6 son backend (Node.js/Express)
- Los proyectos de los capitulos 7-9 son frontend (HTML/CSS/JS y React)
- Los proyectos de los capitulos 10-12 son fullstack o deploy
- Algunos proyectos requieren configurar la base de datos MySQL primero
- Revisar el archivo .env.example para las variables de entorno necesarias

---

## Academia Fibonacci - Curso Node.js Fullstack
**Autor: Dev Juancho**
