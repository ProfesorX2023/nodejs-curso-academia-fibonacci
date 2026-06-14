// Algoritmo 5: Router de Express - Organizacion Modular
// Descripcion: Separa las rutas en modulos usando express.Router

const express = require('express');
const app = express();
app.use(express.json());

// ===== SIMULACION DE RUTAS MODULARES EN UN SOLO ARCHIVO =====
// En un proyecto real, cada router iria en su propio archivo

// --- Router: Usuarios ---
const routerUsuarios = express.Router();
const usuarios = [];

routerUsuarios.get('/', (req, res) => res.json(usuarios));
routerUsuarios.get('/:id', (req, res) => {
    const u = usuarios.find(u => u.id === parseInt(req.params.id));
    u ? res.json(u) : res.status(404).json({ error: "Usuario no encontrado" });
});
routerUsuarios.post('/', (req, res) => {
    const nuevo = { id: usuarios.length + 1, ...req.body };
    usuarios.push(nuevo);
    res.status(201).json(nuevo);
});

// --- Router: Tareas ---
const routerTareas = express.Router();
const tareas = [];

routerTareas.get('/', (req, res) => res.json(tareas));
routerTareas.get('/:id', (req, res) => {
    const t = tareas.find(t => t.id === parseInt(req.params.id));
    t ? res.json(t) : res.status(404).json({ error: "Tarea no encontrada" });
});
routerTareas.post('/', (req, res) => {
    const nueva = { id: tareas.length + 1, completada: false, ...req.body };
    tareas.push(nueva);
    res.status(201).json(nueva);
});
routerTareas.patch('/:id/completar', (req, res) => {
    const t = tareas.find(t => t.id === parseInt(req.params.id));
    if (!t) return res.status(404).json({ error: "Tarea no encontrada" });
    t.completada = !t.completada;
    res.json(t);
});

// --- Router: Reportes ---
const routerReportes = express.Router();

routerReportes.get('/resumen', (req, res) => {
    res.json({
        totalUsuarios: usuarios.length,
        totalTareas: tareas.length,
        tareasCompletadas: tareas.filter(t => t.completada).length,
        tareasPendientes: tareas.filter(t => !t.completada).length
    });
});

// ===== MONTAR ROUTERS =====
app.use('/api/usuarios', routerUsuarios);
app.use('/api/tareas', routerTareas);
app.use('/api/reportes', routerReportes);

app.get('/', (req, res) => {
    res.json({
        api: "TaskManager API v1.0",
        endpoints: {
            usuarios: "/api/usuarios",
            tareas: "/api/tareas",
            reportes: "/api/reportes"
        }
    });
});

app.listen(3000, () => console.log("API modular en http://localhost:3000"));
