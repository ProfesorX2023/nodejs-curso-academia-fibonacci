// Proyecto Capitulo 3: GeekShop API REST Profesional
// Nombre: GeekShop API
// Descripcion: API REST completa para una tienda de productos geek
// con controladores, formato estandar, validaciones y manejo de errores

const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// ===================== ESTRUCTURA DE DATOS =====================
const db = {
    categorias: [
        { id: 1, nombre: "Figuras Coleccionables", slug: "figuras" },
        { id: 2, nombre: "Comics y Mangas", slug: "comics" },
        { id: 3, nombre: "Videojuegos", slug: "videojuegos" },
        { id: 4, nombre: "Ropa Geek", slug: "ropa" },
        { id: 5, nombre: "Accesorios Tech", slug: "accesorios" }
    ],
    productos: [
        { id: 1, nombre: "Funko Pop Iron Man", categoriaId: 1, precio: 299, stock: 45, rating: 4.5, imagen: "funko-ironman.jpg", descripcion: "Figura coleccionable de Iron Man" },
        { id: 2, nombre: "Manga One Piece Vol. 1", categoriaId: 2, precio: 149, stock: 120, rating: 4.8, imagen: "manga-op1.jpg", descripcion: "Primer volumen de One Piece" },
        { id: 3, nombre: "Control Xbox Elite", categoriaId: 3, precio: 3299, stock: 15, rating: 4.7, imagen: "xbox-elite.jpg", descripcion: "Control Elite Series 2" },
        { id: 4, nombre: "T-shirt Naruto", categoriaId: 4, precio: 399, stock: 80, rating: 4.3, imagen: "shirt-naruto.jpg", descripcion: "Playera de Naruto edicion limitada" },
        { id: 5, nombre: "Teclado Mecanico RGB", categoriaId: 5, precio: 1899, stock: 25, rating: 4.6, imagen: "teclado-rgb.jpg", descripcion: "Teclado mecanico con switches rojos" },
        { id: 6, nombre: "Funko Pop Spider-Man", categoriaId: 1, precio: 299, stock: 30, rating: 4.4, imagen: "funko-spiderman.jpg", descripcion: "Figura coleccionable de Spider-Man" }
    ],
    clientes: [
        { id: 1, nombre: "Juan Perez", email: "juan@email.com", direccion: "Calle 123, CDMX", registrado: "2024-01-15" },
        { id: 2, nombre: "Ana Garcia", email: "ana@email.com", direccion: "Av. Principal 456, GDL", registrado: "2024-02-20" }
    ],
    ordenes: [
        { id: 1, clienteId: 1, productos: [{ productoId: 1, cantidad: 2 }, { productoId: 3, cantidad: 1 }], total: 3897, estado: "completada", fecha: "2024-03-10" },
        { id: 2, clienteId: 2, productos: [{ productoId: 2, cantidad: 5 }, { productoId: 5, cantidad: 1 }], total: 2644, estado: "pendiente", fecha: "2024-03-15" }
    ]
};

let siguienteProductoId = 7;
let siguienteClienteId = 3;
let siguienteOrdenId = 3;

// ===================== HELPERS =====================

const respuesta = (ok, data, mensaje = "", error = null) => ({ ok, data, mensaje, error });

const obtenerCategoria = (id) => db.categorias.find(c => c.id === id);
const obtenerProducto = (id) => db.productos.find(p => p.id === id);
const obtenerCliente = (id) => db.clientes.find(c => c.id === id);

// ===================== CONTROLADORES: PRODUCTOS =====================

const productosController = {
    listar(req, res) {
        let { pagina = 1, porPagina = 10, categoriaId, buscar, minPrecio, maxPrecio, ordenar = 'id', direccion = 'asc' } = req.query;
        pagina = parseInt(pagina);
        porPagina = parseInt(porPagina);

        let resultado = db.productos.map(p => ({
            ...p,
            categoria: obtenerCategoria(p.categoriaId)?.nombre
        }));

        // Filtros
        if (categoriaId) resultado = resultado.filter(p => p.categoriaId === parseInt(categoriaId));
        if (minPrecio) resultado = resultado.filter(p => p.precio >= parseFloat(minPrecio));
        if (maxPrecio) resultado = resultado.filter(p => p.precio <= parseFloat(maxPrecio));
        if (buscar) {
            const t = buscar.toLowerCase();
            resultado = resultado.filter(p => p.nombre.toLowerCase().includes(t) || p.descripcion.toLowerCase().includes(t));
        }

        // Ordenar
        resultado.sort((a, b) => {
            const factor = direccion === 'desc' ? -1 : 1;
            if (a[ordenar] < b[ordenar]) return -1 * factor;
            if (a[ordenar] > b[ordenar]) return 1 * factor;
            return 0;
        });

        const total = resultado.length;
        const totalPaginas = Math.ceil(total / porPagina);
        resultado = resultado.slice((pagina - 1) * porPagina, pagina * porPagina);

        res.json(respuesta(true, {
            paginacion: { pagina, porPagina, totalPaginas, totalRegistros: total },
            productos: resultado
        }, "Productos listados"));
    },

    obtener(req, res) {
        const p = obtenerProducto(parseInt(req.params.id));
        if (!p) return res.status(404).json(respuesta(false, null, "", "Producto no encontrado"));
        res.json(respuesta(true, { ...p, categoria: obtenerCategoria(p.categoriaId) }, "Producto encontrado"));
    },

    crear(req, res) {
        const { nombre, categoriaId, precio, stock, descripcion, imagen } = req.body;

        if (!nombre || !categoriaId || !precio) {
            return res.status(400).json(respuesta(false, null, "", "nombre, categoriaId y precio son requeridos"));
        }
        if (precio <= 0) return res.status(400).json(respuesta(false, null, "", "El precio debe ser mayor a 0"));
        if (!obtenerCategoria(categoriaId)) return res.status(400).json(respuesta(false, null, "", "Categoria no existe"));

        const nuevo = { id: siguienteProductoId++, nombre, categoriaId, precio, stock: stock || 0, rating: 0, imagen: imagen || "", descripcion: descripcion || "" };
        db.productos.push(nuevo);
        res.status(201).json(respuesta(true, nuevo, "Producto creado"));
    },

    actualizar(req, res) {
        const p = obtenerProducto(parseInt(req.params.id));
        if (!p) return res.status(404).json(respuesta(false, null, "", "Producto no encontrado"));

        const { nombre, categoriaId, precio, stock, descripcion } = req.body;
        if (nombre) p.nombre = nombre;
        if (categoriaId) p.categoriaId = categoriaId;
        if (precio !== undefined) p.precio = precio;
        if (stock !== undefined) p.stock = stock;
        if (descripcion) p.descripcion = descripcion;

        res.json(respuesta(true, p, "Producto actualizado"));
    },

    eliminar(req, res) {
        const idx = db.productos.findIndex(p => p.id === parseInt(req.params.id));
        if (idx === -1) return res.status(404).json(respuesta(false, null, "", "Producto no encontrado"));

        const eliminado = db.productos.splice(idx, 1)[0];
        res.json(respuesta(true, eliminado, "Producto eliminado"));
    }
};

// ===================== CONTROLADORES: CATEGORIAS =====================

const categoriasController = {
    listar(req, res) {
        const cats = db.categorias.map(c => ({
            ...c,
            totalProductos: db.productos.filter(p => p.categoriaId === c.id).length
        }));
        res.json(respuesta(true, cats, "Categorias listadas"));
    },

    obtener(req, res) {
        const c = obtenerCategoria(parseInt(req.params.id));
        if (!c) return res.status(404).json(respuesta(false, null, "", "Categoria no encontrada"));
        res.json(respuesta(true, { ...c, productos: db.productos.filter(p => p.categoriaId === c.id) }, "Categoria encontrada"));
    }
};

// ===================== CONTROLADORES: ORDENES =====================

const ordenesController = {
    listar(req, res) {
        const ordenes = db.ordenes.map(o => ({
            ...o,
            cliente: obtenerCliente(o.clienteId)
        }));
        res.json(respuesta(true, ordenes, "Ordenes listadas"));
    },

    obtener(req, res) {
        const o = db.ordenes.find(o => o.id === parseInt(req.params.id));
        if (!o) return res.status(404).json(respuesta(false, null, "", "Orden no encontrada"));

        const productosDetalle = o.productos.map(item => ({
            ...item,
            producto: obtenerProducto(item.productoId)
        }));

        res.json(respuesta(true, { ...o, cliente: obtenerCliente(o.clienteId), productos: productosDetalle }, "Orden encontrada"));
    },

    crear(req, res) {
        const { clienteId, productos: items } = req.body;
        if (!clienteId || !items || !Array.isArray(items)) {
            return res.status(400).json(respuesta(false, null, "", "clienteId y productos (array) son requeridos"));
        }

        const cliente = obtenerCliente(clienteId);
        if (!cliente) return res.status(400).json(respuesta(false, null, "", "Cliente no existe"));

        let total = 0;
        const productosOrden = [];

        for (const item of items) {
            const prod = obtenerProducto(item.productoId);
            if (!prod) return res.status(400).json(respuesta(false, null, "", `Producto ${item.productoId} no existe`));
            if (prod.stock < item.cantidad) return res.status(400).json(respuesta(false, null, "", `Stock insuficiente para ${prod.nombre}`));

            prod.stock -= item.cantidad;
            total += prod.precio * item.cantidad;
            productosOrden.push({ productoId: item.productoId, cantidad: item.cantidad });
        }

        const orden = {
            id: siguienteOrdenId++,
            clienteId,
            productos: productosOrden,
            total,
            estado: "pendiente",
            fecha: new Date().toISOString().split('T')[0]
        };

        db.ordenes.push(orden);
        res.status(201).json(respuesta(true, orden, "Orden creada"));
    }
};

// ===================== RUTAS =====================

const router = express.Router();

// Productos
router.get('/productos', productosController.listar);
router.get('/productos/:id', productosController.obtener);
router.post('/productos', productosController.crear);
router.put('/productos/:id', productosController.actualizar);
router.delete('/productos/:id', productosController.eliminar);

// Categorias
router.get('/categorias', categoriasController.listar);
router.get('/categorias/:id', categoriasController.obtener);

// Ordenes
router.get('/ordenes', ordenesController.listar);
router.get('/ordenes/:id', ordenesController.obtener);
router.post('/ordenes', ordenesController.crear);

// Dashboard
router.get('/dashboard', (req, res) => {
    const totalVentas = db.ordenes.filter(o => o.estado === "completada").reduce((sum, o) => sum + o.total, 0);

    res.json(respuesta(true, {
        resumen: {
            totalProductos: db.productos.length,
            totalCategorias: db.categorias.length,
            totalClientes: db.clientes.length,
            totalOrdenes: db.ordenes.length,
            ingresosTotales: totalVentas,
            productosEnStock: db.productos.reduce((sum, p) => sum + p.stock, 0)
        },
        productosBajoStock: db.productos.filter(p => p.stock < 20).map(p => ({ id: p.id, nombre: p.nombre, stock: p.stock })),
        ordenesRecientes: db.ordenes.slice(-5).reverse(),
        categoriasConVentas: db.categorias.map(c => ({
            categoria: c.nombre,
            productos: db.productos.filter(p => p.categoriaId === c.id).length
        }))
    }, "Dashboard cargado"));
});

app.use('/api', router);

// ===================== INICIO =====================
app.get('/', (req, res) => {
    res.json({
        api: "GeekShop API",
        version: "1.0.0",
        descripcion: "API REST para tienda geek - Academia Fibonacci",
        documentacion: {
            productos: "GET|POST|PUT|DELETE /api/productos",
            categorias: "GET /api/categorias",
            ordenes: "GET|POST /api/ordenes",
            dashboard: "GET /api/dashboard"
        }
    });
});

// Error 404
app.use((req, res) => {
    res.status(404).json(respuesta(false, null, "", `Ruta ${req.method} ${req.path} no encontrada`));
});

app.listen(PORT, () => {
    console.log(`GeekShop API corriendo en http://localhost:${PORT}`);
    console.log("Endpoints principales:");
    console.log(`  - GET  http://localhost:${PORT}/api/productos`);
    console.log(`  - GET  http://localhost:${PORT}/api/categorias`);
    console.log(`  - GET  http://localhost:${PORT}/api/ordenes`);
    console.log(`  - GET  http://localhost:${PORT}/api/dashboard`);
});
