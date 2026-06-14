// Algoritmo 3: Parametros de Ruta y Query Strings
// Descripcion: Filtra y busca productos usando parametros de URL

const express = require('express');
const app = express();

const productos = [
    { id: 1, nombre: "Laptop HP", categoria: "tecnologia", precio: 8500, stock: 12 },
    { id: 2, nombre: "Mouse Logitech", categoria: "tecnologia", precio: 350, stock: 45 },
    { id: 3, nombre: "Escritorio", categoria: "muebles", precio: 2500, stock: 8 },
    { id: 4, nombre: "Silla Gamer", categoria: "muebles", precio: 3200, stock: 15 },
    { id: 5, nombre: "Monitor LG", categoria: "tecnologia", precio: 4200, stock: 20 },
    { id: 6, nombre: "Lampara LED", categoria: "iluminacion", precio: 280, stock: 30 }
];

// Buscar por ID (parametro de ruta)
app.get('/productos/:id', (req, res) => {
    const p = productos.find(pr => pr.id === parseInt(req.params.id));
    p ? res.json(p) : res.status(404).json({ error: "Producto no encontrado" });
});

// Buscar con query strings: /productos?categoria=tecnologia&minPrecio=1000
app.get('/productos', (req, res) => {
    let resultado = [...productos];

    const { categoria, minPrecio, maxPrecio, nombre } = req.query;

    if (categoria) resultado = resultado.filter(p => p.categoria === categoria);
    if (minPrecio) resultado = resultado.filter(p => p.precio >= parseFloat(minPrecio));
    if (maxPrecio) resultado = resultado.filter(p => p.precio <= parseFloat(maxPrecio));
    if (nombre) resultado = resultado.filter(p => 
        p.nombre.toLowerCase().includes(nombre.toLowerCase())
    );

    res.json({ 
        filtros: req.query, 
        total: resultado.length, 
        productos: resultado 
    });
});

// Buscar por categoria (parametro de ruta)
app.get('/categoria/:cat', (req, res) => {
    const resultado = productos.filter(p => p.categoria === req.params.cat);
    res.json({ categoria: req.params.cat, productos: resultado });
});

app.listen(3000, () => console.log("API de Productos en http://localhost:3000/productos"));
