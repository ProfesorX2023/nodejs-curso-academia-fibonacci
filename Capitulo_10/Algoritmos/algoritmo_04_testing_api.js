// Algoritmo 4: Testing de API con Jest
// Descripcion: Tests automatizados para los endpoints
// Requiere: npm install --save-dev jest supertest

const request = require('supertest');
const express = require('express');

// Crear app de prueba
const app = express();
app.use(express.json());

// Datos en memoria para tests
let productos = [
    { id: 1, nombre: 'Producto Test', precio: 100, categoria: 'test' }
];

// Endpoints
app.get('/api/productos', (req, res) => {
    res.json({ ok: true, productos });
});

app.get('/api/productos/:id', (req, res) => {
    const p = productos.find(pr => pr.id === parseInt(req.params.id));
    if (!p) return res.status(404).json({ ok: false, error: 'No encontrado' });
    res.json({ ok: true, producto: p });
});

app.post('/api/productos', (req, res) => {
    const { nombre, precio } = req.body;
    if (!nombre || !precio) return res.status(400).json({ ok: false, error: 'Datos incompletos' });
    const nuevo = { id: productos.length + 1, nombre, precio, categoria: req.body.categoria || 'general' };
    productos.push(nuevo);
    res.status(201).json({ ok: true, producto: nuevo });
});

app.put('/api/productos/:id', (req, res) => {
    const p = productos.find(pr => pr.id === parseInt(req.params.id));
    if (!p) return res.status(404).json({ ok: false, error: 'No encontrado' });
    Object.assign(p, req.body);
    res.json({ ok: true, producto: p });
});

app.delete('/api/productos/:id', (req, res) => {
    const idx = productos.findIndex(pr => pr.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ ok: false, error: 'No encontrado' });
    const eliminado = productos.splice(idx, 1);
    res.json({ ok: true, producto: eliminado[0] });
});

// ===== TESTS =====

describe('API de Productos', () => {
    // Limpiar antes de cada test
    beforeEach(() => {
        productos = [{ id: 1, nombre: 'Producto Test', precio: 100, categoria: 'test' }];
    });

    describe('GET /api/productos', () => {
        test('debe retornar lista de productos', async () => {
            const res = await request(app).get('/api/productos');
            expect(res.status).toBe(200);
            expect(res.body.ok).toBe(true);
            expect(res.body.productos).toBeInstanceOf(Array);
            expect(res.body.productos.length).toBe(1);
        });
    });

    describe('GET /api/productos/:id', () => {
        test('debe retornar un producto existente', async () => {
            const res = await request(app).get('/api/productos/1');
            expect(res.status).toBe(200);
            expect(res.body.producto.nombre).toBe('Producto Test');
        });

        test('debe retornar 404 para producto inexistente', async () => {
            const res = await request(app).get('/api/productos/999');
            expect(res.status).toBe(404);
            expect(res.body.ok).toBe(false);
        });
    });

    describe('POST /api/productos', () => {
        test('debe crear un nuevo producto', async () => {
            const res = await request(app)
                .post('/api/productos')
                .send({ nombre: 'Nuevo Producto', precio: 200, categoria: 'nueva' });

            expect(res.status).toBe(201);
            expect(res.body.ok).toBe(true);
            expect(res.body.producto.nombre).toBe('Nuevo Producto');
            expect(productos.length).toBe(2);
        });

        test('debe retornar 400 si faltan datos', async () => {
            const res = await request(app)
                .post('/api/productos')
                .send({ nombre: 'Sin Precio' });

            expect(res.status).toBe(400);
            expect(res.body.ok).toBe(false);
        });
    });

    describe('PUT /api/productos/:id', () => {
        test('debe actualizar un producto', async () => {
            const res = await request(app)
                .put('/api/productos/1')
                .send({ nombre: 'Producto Actualizado', precio: 150 });

            expect(res.status).toBe(200);
            expect(res.body.producto.nombre).toBe('Producto Actualizado');
            expect(res.body.producto.precio).toBe(150);
        });
    });

    describe('DELETE /api/productos/:id', () => {
        test('debe eliminar un producto', async () => {
            const res = await request(app).delete('/api/productos/1');
            expect(res.status).toBe(200);
            expect(productos.length).toBe(0);
        });
    });
});

// Ejecutar: npx jest testing_api.test.js
