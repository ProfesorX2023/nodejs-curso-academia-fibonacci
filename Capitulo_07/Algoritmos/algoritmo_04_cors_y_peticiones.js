// Algoritmo 4: Configuracion CORS y Tipos de Peticiones HTTP
// Descripcion: Cliente que maneja diferentes tipos de peticiones y CORS

const express = require('express');
const cors = require('cors');
const app = express();
app.use(express.json());

// ===== CONFIGURACION CORS =====

// 1. CORS abierto (desarrollo)
// app.use(cors());

// 2. CORS restringido
// app.use(cors({ origin: 'http://localhost:5173' }));

// 3. CORS configurado
app.use(cors({
    origin: function (origin, callback) {
        // Permitir localhost y el dominio de produccion
        const permitidos = ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5500', undefined]; // undefined = mismo origen (Postman)
        if (permitidos.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('No permitido por CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
    maxAge: 86400 // Cache preflight por 24 horas
}));

// ===== ENDPOINTS DE PRUEBA =====

// Headers disponibles
app.options('*', cors()); // Enable pre-flight for all routes

app.get('/api/test', (req, res) => {
    res.json({
        mensaje: "GET exitoso",
        headersRecibidos: {
            origin: req.headers.origin,
            contentType: req.headers['content-type'],
            authorization: req.headers.authorization ? 'Presente' : 'Ausente'
        }
    });
});

app.post('/api/test', (req, res) => {
    res.json({ mensaje: "POST exitoso", datosRecibidos: req.body });
});

app.put('/api/test/:id', (req, res) => {
    res.json({ mensaje: "PUT exitoso", id: req.params.id, datos: req.body });
});

app.patch('/api/test/:id', (req, res) => {
    res.json({ mensaje: "PATCH exitoso", id: req.params.id, datos: req.body });
});

app.delete('/api/test/:id', (req, res) => {
    res.json({ mensaje: "DELETE exitoso", id: req.params.id });
});

// ===== CLIENTE JS (ejemplo de como usar desde frontend) =====
const ejemploClienteJS = `
// CLIENTE EJEMPLO (guardar como cliente-cors.js)

const API = 'http://localhost:3000/api';

// GET simple
fetch(API + '/test')
    .then(r => r.json())
    .then(data => console.log('GET:', data));

// POST con JSON
fetch(API + '/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre: 'Fibo', curso: 'Node.js' })
})
    .then(r => r.json())
    .then(data => console.log('POST:', data));

// PUT
fetch(API + '/test/42', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre: 'Actualizado' })
})
    .then(r => r.json())
    .then(data => console.log('PUT:', data));

// DELETE
fetch(API + '/test/42', { method: 'DELETE' })
    .then(r => r.json())
    .then(data => console.log('DELETE:', data));

// Con async/await y auth header
async function peticionAutenticada() {
    const res = await fetch(API + '/test', {
        headers: { 'Authorization': 'Bearer token_aqui' }
    });
    return await res.json();
}
`;

app.get('/cliente-ejemplo', (req, res) => {
    res.type('text/plain').send(ejemploClienteJS);
});

app.listen(3000, () => console.log("CORS API en http://localhost:3000"));
