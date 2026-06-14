// Algoritmo 2: Separacion de Controladores y Rutas
// Descripcion: Muestra como separar la logica de negocio de las rutas

const express = require('express');
const app = express();
app.use(express.json());

// ============ SIMULACION EN UN SOLO ARCHIVO ============
// En un proyecto real:
// src/controllers/productos.controller.js
// src/routes/productos.routes.js

// ===== CONTROLADOR =====
const productosController = {
    // "Base de datos" en memoria
    _productos: [
        { id: 1, nombre: "Teclado Mecanico", categoria: "perifericos", precio: 1200, stock: 15 },
        { id: 2, nombre: "Mouse Gamer", categoria: "perifericos", precio: 850, stock: 23 },
        { id: 3, nombre: "Monitor 27\"", categoria: "monitores", precio: 4500, stock: 8 }
    ],
    _siguienteId: 4,

    listar(req, res) {
        let resultado = [...this._productos];

        // Filtros
        if (req.query.categoria) {
            resultado = resultado.filter(p => p.categoria === req.query.categoria);
        }
        if (req.query.minPrecio) {
            resultado = resultado.filter(p => p.precio >= parseFloat(req.query.minPrecio));
        }

        res.json({ ok: true, total: resultado.length, productos: resultado });
    },

    obtener(req, res) {
        const producto = this._productos.find(p => p.id === parseInt(req.params.id));
        if (!producto) {
            return res.status(404).json({ ok: false, mensaje: "Producto no encontrado" });
        }
        res.json({ ok: true, producto });
    },

    crear(req, res) {
        const { nombre, categoria, precio, stock } = req.body;

        // Validaciones
        if (!nombre) return res.status(400).json({ ok: false, mensaje: "El nombre es requerido" });
        if (!precio || precio <= 0) return res.status(400).json({ ok: false, mensaje: "Precio invalido" });

        const nuevo = {
            id: this._siguienteId++,
            nombre,
            categoria: categoria || "general",
            precio,
            stock: stock || 0
        };

        this._productos.push(nuevo);
        res.status(201).json({ ok: true, mensaje: "Producto creado", producto: nuevo });
    },

    actualizar(req, res) {
        const producto = this._productos.find(p => p.id === parseInt(req.params.id));
        if (!producto) return res.status(404).json({ ok: false, mensaje: "Producto no encontrado" });

        const { nombre, categoria, precio, stock } = req.body;
        if (nombre) producto.nombre = nombre;
        if (categoria) producto.categoria = categoria;
        if (precio !== undefined) producto.precio = precio;
        if (stock !== undefined) producto.stock = stock;

        res.json({ ok: true, mensaje: "Producto actualizado", producto });
    },

    eliminar(req, res) {
        const idx = this._productos.findIndex(p => p.id === parseInt(req.params.id));
        if (idx === -1) return res.status(404).json({ ok: false, mensaje: "Producto no encontrado" });

        const eliminado = this._productos.splice(idx, 1)[0];
        res.json({ ok: true, mensaje: "Producto eliminado", producto: eliminado });
    }
};

// ===== RUTAS =====
const router = express.Router();

router.get('/', (req, res) => productosController.listar(req, res));
router.get('/:id', (req, res) => productosController.obtener(req, res));
router.post('/', (req, res) => productosController.crear(req, res));
router.put('/:id', (req, res) => productosController.actualizar(req, res));
router.delete('/:id', (req, res) => productosController.eliminar(req, res));

app.use('/api/productos', router);

app.get('/', (req, res) => {
    res.json({ api: "TiendaAPI v1.0", recursos: ["/api/productos"] });
});

app.listen(3000, () => console.log("API con controladores en http://localhost:3000"));
