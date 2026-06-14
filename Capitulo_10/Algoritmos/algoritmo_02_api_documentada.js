// Algoritmo 2: API Auto-Documentada
// Descripcion: Genera documentacion automatica de los endpoints

const express = require('express');
const app = express();
app.use(express.json());

// ===== SISTEMA DE DOCUMENTACION =====
const endpoints = [];

function documentar(metodo, ruta, descripcion, parametros = [], respuestas = {}) {
    endpoints.push({ metodo, ruta, descripcion, parametros, respuestas });
}

// ===== ENDPOINTS =====

// Documentar: GET /productos
documentar('GET', '/api/productos', 'Listar todos los productos', [
    { nombre: 'pagina', tipo: 'query', opcional: true, descripcion: 'Numero de pagina' },
    { nombre: 'limite', tipo: 'query', opcional: true, descripcion: 'Productos por pagina' },
    { nombre: 'categoria', tipo: 'query', opcional: true, descripcion: 'Filtrar por categoria' }
], {
    200: { descripcion: 'Lista de productos', ejemplo: { ok: true, productos: [], total: 0 } },
    500: { descripcion: 'Error del servidor' }
});

app.get('/api/productos', (req, res) => {
    res.json({ ok: true, productos: [], total: 0 });
});

// Documentar: POST /productos
documentar('POST', '/api/productos', 'Crear un nuevo producto', [
    { nombre: 'nombre', tipo: 'body', opcional: false, descripcion: 'Nombre del producto' },
    { nombre: 'precio', tipo: 'body', opcional: false, descripcion: 'Precio del producto' },
    { nombre: 'categoria', tipo: 'body', opcional: true, descripcion: 'Categoria' }
], {
    201: { descripcion: 'Producto creado' },
    400: { descripcion: 'Datos invalidos' }
});

app.post('/api/productos', (req, res) => {
    res.status(201).json({ ok: true, mensaje: 'Producto creado' });
});

// Documentar: GET /productos/:id
documentar('GET', '/api/productos/:id', 'Obtener un producto por ID', [
    { nombre: 'id', tipo: 'param', opcional: false, descripcion: 'ID del producto' }
], {
    200: { descripcion: 'Producto encontrado' },
    404: { descripcion: 'Producto no encontrado' }
});

app.get('/api/productos/:id', (req, res) => {
    res.json({ ok: true, producto: { id: req.params.id } });
});

// ===== RUTA DE DOCUMENTACION =====

app.get('/', (req, res) => {
    const html = generarHTMLDocumentacion();
    res.send(html);
});

app.get('/api/docs/json', (req, res) => {
    res.json({ api: 'Mi API', version: '1.0.0', endpoints });
});

function generarHTMLDocumentacion() {
    const lista = endpoints.map(ep => `
        <div class="endpoint">
            <div class="endpoint-header">
                <span class="metodo ${ep.metodo}">${ep.metodo}</span>
                <code>${ep.ruta}</code>
            </div>
            <p class="descripcion">${ep.descripcion}</p>

            ${ep.parametros.length > 0 ? `
                <h4>Parametros:</h4>
                <table>
                    <thead><tr><th>Nombre</th><th>Tipo</th><th>Obligatorio</th><th>Descripcion</th></tr></thead>
                    <tbody>
                        ${ep.parametros.map(p => `
                            <tr>
                                <td><code>${p.nombre}</code></td>
                                <td>${p.tipo}</td>
                                <td>${p.opcional ? 'No' : 'Si'}</td>
                                <td>${p.descripcion}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : ''}

            <h4>Respuestas:</h4>
            <ul class="respuestas">
                ${Object.entries(ep.respuestas).map(([codigo, info]) => `
                    <li><span class="status-${codigo}">${codigo}</span> - ${info.descripcion}</li>
                `).join('')}
            </ul>
        </div>
    `).join('');

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>API Documentation</title>
            <style>
                body { font-family: system-ui; max-width: 900px; margin: 40px auto; padding: 0 20px; }
                .endpoint { background: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
                .endpoint-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
                .metodo { padding: 4px 12px; border-radius: 4px; font-weight: bold; font-size: 12px; text-transform: uppercase; }
                .metodo.GET { background: #d4edda; color: #155724; }
                .metodo.POST { background: #d1ecf1; color: #0c5460; }
                .metodo.PUT { background: #fff3cd; color: #856404; }
                .metodo.DELETE { background: #f8d7da; color: #721c24; }
                code { background: #e9ecef; padding: 2px 8px; border-radius: 4px; font-family: monospace; }
                table { width: 100%; border-collapse: collapse; margin: 12px 0; }
                th, td { text-align: left; padding: 8px; border-bottom: 1px solid #ddd; }
                .respuestas { list-style: none; padding: 0; }
                .respuestas li { margin: 4px 0; }
            </style>
        </head>
        <body>
            <h1>Documentacion de la API</h1>
            <p>Total de endpoints: ${endpoints.length}</p>
            ${lista}
        </body>
        </html>
    `;
}

app.listen(3000, () => console.log('API Documentada en http://localhost:3000'));
