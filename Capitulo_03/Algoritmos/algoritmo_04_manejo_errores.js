// Algoritmo 4: Manejo Centralizado de Errores
// Descripcion: Implementa un sistema centralizado para capturar y responder errores

const express = require('express');
const app = express();
app.use(express.json());

// ===== CLASE DE ERROR PERSONALIZADO =====
class AppError extends Error {
    constructor(mensaje, codigo = 500, detalles = null) {
        super(mensaje);
        this.codigo = codigo;
        this.detalles = detalles;
        this.fecha = new Date().toISOString();
    }
}

// Errores comunes
const Errores = {
    noEncontrado: (recurso) => new AppError(`${recurso} no encontrado`, 404),
    datosInvalidos: (detalles) => new AppError("Datos invalidos", 400, detalles),
    sinAutorizacion: () => new AppError("No autorizado", 401),
    conflicto: (mensaje) => new AppError(mensaje, 409),
    servidor: (mensaje) => new AppError(mensaje || "Error interno", 500)
};

// ===== BASE DE DATOS =====
const tareas = [];

// ===== RUTAS =====

// Middleware de try/catch async automatico
function asyncHandler(fn) {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

// Crear tarea
app.post('/tareas', asyncHandler((req, res) => {
    const { titulo, descripcion } = req.body;

    if (!titulo) throw Errores.datosInvalidos("El titulo es obligatorio");
    if (titulo.length < 3) throw Errores.datosInvalidos("El titulo debe tener al menos 3 caracteres");

    const existe = tareas.find(t => t.titulo === titulo);
    if (existe) throw Errores.conflicto("Ya existe una tarea con ese titulo");

    const nueva = {
        id: tareas.length + 1,
        titulo,
        descripcion: descripcion || "",
        completada: false,
        creadaEn: new Date().toISOString()
    };

    tareas.push(nueva);
    res.status(201).json({ ok: true, data: nueva });
}));

// Obtener tarea (puede lanzar error)
app.get('/tareas/:id', asyncHandler((req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id)) throw Errores.datosInvalidos("El ID debe ser un numero");

    const tarea = tareas.find(t => t.id === id);
    if (!tarea) throw Errores.noEncontrado("Tarea");

    res.json({ ok: true, data: tarea });
}));

// Simular error de servidor
app.get('/error-servidor', asyncHandler(() => {
    throw Errores.servidor("Fallo la conexion a la base de datos");
}));

// ===== MIDDLEWARE GLOBAL DE ERRORES =====
app.use((err, req, res, next) => {
    console.error(`[ERROR ${new Date().toISOString()}] ${err.codigo || 500}: ${err.message}`);

    if (err instanceof AppError) {
        return res.status(err.codigo).json({
            ok: false,
            error: {
                mensaje: err.message,
                codigo: err.codigo,
                detalles: err.detalles,
                timestamp: err.fecha
            }
        });
    }

    // Error no manejado
    res.status(500).json({
        ok: false,
        error: {
            mensaje: "Error interno del servidor",
            codigo: 500
        }
    });
});

app.listen(3000, () => console.log("API con manejo de errores en http://localhost:3000"));
