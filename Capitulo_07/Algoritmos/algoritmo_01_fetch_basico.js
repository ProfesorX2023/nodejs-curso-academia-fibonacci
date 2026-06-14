// Algoritmo 1: Consumir API con fetch (HTML + JS)
// Descripcion: Cliente JavaScript que consume una API REST
// Guardar como: app.js (usar con un index.html que lo incluya)

const API_URL = 'http://localhost:3000/api';

// ===== FUNCIONES DE API =====

// GET - Listar productos
async function obtenerProductos() {
    try {
        const response = await fetch(`${API_URL}/productos`);
        if (!response.ok) throw new Error(`Error: ${response.status}`);

        const data = await response.json();
        console.log('Productos:', data);
        mostrarProductos(data.productos || data);
        return data;
    } catch (error) {
        console.error('Error al obtener productos:', error.message);
        mostrarError(error.message);
    }
}

// GET - Obtener un producto
async function obtenerProducto(id) {
    try {
        const response = await fetch(`${API_URL}/productos/${id}`);
        if (!response.ok) throw new Error('Producto no encontrado');

        const data = await response.json();
        mostrarDetalle(data.producto || data);
        return data;
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// POST - Crear producto
async function crearProducto(producto) {
    try {
        const response = await fetch(`${API_URL}/productos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(producto)
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al crear');

        console.log('Producto creado:', data);
        alert('Producto creado exitosamente!');
        return data;
    } catch (error) {
        console.error('Error:', error.message);
        alert('Error: ' + error.message);
    }
}

// PUT - Actualizar producto
async function actualizarProducto(id, cambios) {
    try {
        const response = await fetch(`${API_URL}/productos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cambios)
        });

        const data = await response.json();
        console.log('Producto actualizado:', data);
        return data;
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// DELETE - Eliminar producto
async function eliminarProducto(id) {
    if (!confirm('¿Estas seguro de eliminar este producto?')) return;

    try {
        const response = await fetch(`${API_URL}/productos/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();
        console.log('Producto eliminado:', data);

        // Recargar lista
        obtenerProductos();
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// ===== FUNCIONES DE UI =====

function mostrarProductos(productos) {
    const contenedor = document.getElementById('lista-productos');
    if (!contenedor) return;

    contenedor.innerHTML = productos.map(p => `
        <div class="producto-card" data-id="${p.id}">
            <h3>${p.nombre}</h3>
            <p class="precio">$${p.precio}</p>
            <p class="stock">Stock: ${p.stock}</p>
            <div class="acciones">
                <button onclick="obtenerProducto(${p.id})">Ver</button>
                <button onclick="eliminarProducto(${p.id})">Eliminar</button>
            </div>
        </div>
    `).join('');
}

function mostrarDetalle(producto) {
    const contenedor = document.getElementById('detalle-producto');
    if (!contenedor) return;

    contenedor.innerHTML = `
        <h2>${producto.nombre}</h2>
        <p><strong>Precio:</strong> $${producto.precio}</p>
        <p><strong>Stock:</strong> ${producto.stock}</p>
        <p><strong>Descripcion:</strong> ${producto.descripcion || 'Sin descripcion'}</p>
    `;
}

function mostrarError(mensaje) {
    const contenedor = document.getElementById('error');
    if (contenedor) contenedor.textContent = mensaje;
}

// ===== INICIALIZACION =====
document.addEventListener('DOMContentLoaded', () => {
    // Cargar productos al iniciar
    obtenerProductos();

    // Formulario de creacion
    const form = document.getElementById('form-producto');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const producto = {
                nombre: document.getElementById('nombre').value,
                precio: parseFloat(document.getElementById('precio').value),
                stock: parseInt(document.getElementById('stock').value),
                descripcion: document.getElementById('descripcion').value
            };
            crearProducto(producto).then(() => {
                form.reset();
                obtenerProductos();
            });
        });
    }
});
