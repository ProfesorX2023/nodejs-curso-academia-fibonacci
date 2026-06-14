// Algoritmo 3: Manejo Global de Errores
// Descripcion: Captura y maneja todos los errores de forma centralizada

const express = require('express');
const app = express();
app.use(express.json());

// ===== CLASES DE ERROR PERSONALIZADAS =====

class AppError extends Error {
    constructor(mensaje, statusCode = 500, codigo = 'INTERNAL_ERROR') {
        super(mensaje);
        this.statusCode = statusCode;
        this.codigo = codigo;
        this.fecha = new Date().toISOString();
        Error.captureStackTrace(this, this.constructor);
    }
}

class ErrorValidacion extends AppError {
    constructor(mensaje, detalles = []) {
        super(mensaje, 400, 'VALIDATION_ERROR');
        this.detalles = detalles;
    }
}

class ErrorAutenticacion extends AppError {
    constructor(mensaje = "No autorizado") {
        super(mensaje, 401, 'AUTH_ERROR');
    }
}

class ErrorPermiso extends AppError {
    constructor(mensaje = "Acceso denegado") {
        super(mensaje, 403, 'FORBIDDEN');
    }
}

class ErrorNoEncontrado extends AppError {
    constructor(recurso = "Recurso") {
        super(`${recurso} no encontrado`, 404, 'NOT_FOUND');
    }
}

// ===== RUTAS QUE GENERAN ERRORES =====

// Error de validacion
app.post('/api/datos', (req, res, next) => {
    const { nombre, edad } = req.body;
    if (!nombre || !edad) {
        return next(new ErrorValidacion("Datos incompletos", [
            !nombre ? { campo: 'nombre', error: 'Requerido' } : null,
            !edad ? { campo: 'edad', error: 'Requerido' } : null
        ].filter(Boolean)));
    }
    res.json({ ok: true, datos: req.body });
});

// Error de recurso no encontrado
app.get('/api/usuarios/:id', (req, res, next) => {
    const id = parseInt(req.params.id);
    if (id > 100) {
        return next(new ErrorNoEncontrado("Usuario"));
    }
    res.json({ ok: true, usuario: { id, nombre: "Ejemplo" } });
});

// Error de autenticacion
app.get('/api/secreto', (req, res, next) => {
    const token = req.headers.authorization;
    if (!token) {
        return next(new ErrorAutenticacion("Token no proporcionado"));
    }
    res.json({ ok: true, secreto: "Contenido secreto" });
});

// Error de permisos
app.delete('/api/admin/usuarios/:id', (req, res, next) => {
    const rol = req.headers['x-rol'];
    if (rol !== 'admin') {
        return next(new ErrorPermiso("Se requiere rol de administrador"));
    }
    res.json({ ok: true, mensaje: "Usuario eliminado" });
});

// Error inesperado (simulado)
app.get('/api/error-interno', (req, res, next) => {
    next(new AppError("Fallo la conexion con el servicio de pagos", 500, 'PAYMENT_SERVICE_ERROR'));
});

// Error de tipo (no manejado)
app.get('/api/bug', (req, res, next) => {
    throw new Error("Este es un error no esperado del sistema");
});

// Async error
app.get('/api/async-error', async (req, res, next) => {
    try {
        await Promise.reject(new ErrorNoEncontrado("Recurso async"));
    } catch (err) {
        next(err);
    }
});

// ===== MIDDLEWARE GLOBAL DE ERRORES =====
// Debe ir DESPUES de todas las rutas

app.use((err, req, res, next) => {
    // Log del error (en produccion, usar logger como winston)
    console.error(`[ERROR ${new Date().toISOString()}] ${err.codigo || 'UNKNOWN'} | ${err.statusCode || 500} | ${err.message}`);

    // Si es un error de nuestra aplicacion
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            ok: false,
            error: {
                codigo: err.codigo,
                mensaje: err.message,
                detalles: err.detalles || null,
                timestamp: err.fecha
            }
        });
    }

    // Errores inesperados (no exponer detalles en produccion)
    const esDev = process.env.NODE_ENV !== 'production';

    res.status(500).json({
        ok: false,
        error: {
            codigo: 'INTERNAL_ERROR',
            mensaje: esDev ? err.message : "Error interno del servidor",
            stack: esDev ? err.stack : undefined
        }
    });
});

app.listen(3000, () => console.log("API con manejo global de errores en http://localhost:3000"));
