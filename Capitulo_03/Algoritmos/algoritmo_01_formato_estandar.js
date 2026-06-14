// Algoritmo 1: Formato de Respuesta Estandar { ok, data, mensaje }
// Descripcion: Implementa respuestas REST consistentes en toda la API

const express = require('express');
const app = express();
app.use(express.json());

// Helper para respuestas estandar
const respuesta = {
    exito: (data, mensaje = "Operacion exitosa") => ({ ok: true, data, mensaje }),
    error: (mensaje = "Error del servidor", codigo = 500, detalles = null) => ({ 
        ok: false, error: { mensaje, codigo, detalles } 
    }),
    creado: (data, mensaje = "Recurso creado") => ({ ok: true, data, mensaje, codigo: 201 }),
    noEncontrado: (recurso = "Recurso") => ({ ok: false, error: { mensaje: `${recurso} no encontrado`, codigo: 404 } })
};

// Datos de ejemplo
let items = [
    { id: 1, nombre: "Item A", valor: 100 },
    { id: 2, nombre: "Item B", valor: 200 }
];

// Middleware para envolver respuestas
function envolverRespuesta(req, res, next) {
    res.enviarExito = (data, mensaje) => res.json(respuesta.exito(data, mensaje));
    res.enviarError = (mensaje, status = 500) => res.status(status).json(respuesta.error(mensaje, status));
    res.enviarCreado = (data, mensaje) => res.status(201).json(respuesta.creado(data, mensaje));
    res.noEncontrado = (recurso) => res.status(404).json(respuesta.noEncontrado(recurso));
    next();
}

app.use(envolverRespuesta);

// GET - Listar
app.get('/items', (req, res) => {
    res.enviarExito(items, `Se encontraron ${items.length} items`);
});

// GET - Obtener uno
app.get('/items/:id', (req, res) => {
    const item = items.find(i => i.id === parseInt(req.params.id));
    if (!item) return res.noEncontrado("Item");
    res.enviarExito(item, "Item encontrado");
});

// POST - Crear
app.post('/items', (req, res) => {
    const { nombre, valor } = req.body;
    if (!nombre) return res.enviarError("El nombre es obligatorio", 400);

    const nuevo = { id: items.length + 1, nombre, valor: valor || 0 };
    items.push(nuevo);
    res.enviarCreado(nuevo, "Item creado correctamente");
});

// PUT - Actualizar
app.put('/items/:id', (req, res) => {
    const item = items.find(i => i.id === parseInt(req.params.id));
    if (!item) return res.noEncontrado("Item");

    Object.assign(item, req.body);
    res.enviarExito(item, "Item actualizado");
});

// DELETE - Eliminar
app.delete('/items/:id', (req, res) => {
    const idx = items.findIndex(i => i.id === parseInt(req.params.id));
    if (idx === -1) return res.noEncontrado("Item");

    const eliminado = items.splice(idx, 1)[0];
    res.enviarExito(eliminado, "Item eliminado");
});

app.listen(3000, () => console.log("API con formato estandar en http://localhost:3000"));
