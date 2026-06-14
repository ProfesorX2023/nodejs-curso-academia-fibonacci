// Algoritmo 5: Paginacion y Ordenamiento de Resultados
// Descripcion: Implementa paginacion, ordenamiento y busqueda en listados

const express = require('express');
const app = express();

// Generar datos de prueba
const productos = Array.from({ length: 100 }, (_, i) => ({
    id: i + 1,
    nombre: `Producto ${i + 1}`,
    categoria: ["electronica", "ropa", "hogar", "deportes"][i % 4],
    precio: Math.floor(Math.random() * 1000) + 10,
    stock: Math.floor(Math.random() * 50),
    rating: (Math.random() * 5).toFixed(1),
    fecha: new Date(2024, i % 12, (i % 28) + 1).toISOString()
}));

// GET /productos?pagina=1&porPagina=10&ordenar=precio&direccion=desc&categoria=electronica
app.get('/productos', (req, res) => {
    let resultado = [...productos];

    // 1. Filtrar
    const { categoria, minPrecio, maxPrecio, buscar } = req.query;

    if (categoria) {
        resultado = resultado.filter(p => p.categoria === categoria);
    }
    if (minPrecio) {
        resultado = resultado.filter(p => p.precio >= parseFloat(minPrecio));
    }
    if (maxPrecio) {
        resultado = resultado.filter(p => p.precio <= parseFloat(maxPrecio));
    }
    if (buscar) {
        const termino = buscar.toLowerCase();
        resultado = resultado.filter(p => p.nombre.toLowerCase().includes(termino));
    }

    const totalFiltrados = resultado.length;

    // 2. Ordenar
    const ordenarPor = req.query.ordenar || 'id';
    const direccion = req.query.direccion === 'desc' ? -1 : 1;

    resultado.sort((a, b) => {
        let valA = a[ordenarPor];
        let valB = b[ordenarPor];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return -1 * direccion;
        if (valA > valB) return 1 * direccion;
        return 0;
    });

    // 3. Paginar
    const pagina = parseInt(req.query.pagina) || 1;
    const porPagina = parseInt(req.query.porPagina) || 10;
    const totalPaginas = Math.ceil(resultado.length / porPagina);
    const inicio = (pagina - 1) * porPagina;
    const fin = inicio + porPagina;

    resultado = resultado.slice(inicio, fin);

    // 4. Responder
    res.json({
        ok: true,
        paginacion: {
            paginaActual: pagina,
            porPagina,
            totalPaginas,
            totalRegistros: totalFiltrados,
            tieneSiguiente: pagina < totalPaginas,
            tieneAnterior: pagina > 1
        },
        filtrosAplicados: { categoria, minPrecio, maxPrecio, buscar, ordenarPor, direccion: direccion === 1 ? 'asc' : 'desc' },
        productos: resultado
    });
});

app.listen(3000, () => console.log("API con paginacion en http://localhost:3000/productos"));
