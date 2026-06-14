// Algoritmo 5: Consumir API desde React
// Descripcion: Patrones para consumir APIs REST en aplicaciones React

import React, { useState, useEffect } from 'react';

// ===== HOOK PERSONALIZADO: useApi =====
function useApi(url, opciones = {}) {
    const [data, setData] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelado = false;

        async function fetchData() {
            try {
                setCargando(true);
                setError(null);

                const res = await fetch(url, opciones);

                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
                }

                const resultado = await res.json();

                if (!cancelado) {
                    setData(resultado);
                }
            } catch (err) {
                if (!cancelado) {
                    setError(err.message);
                }
            } finally {
                if (!cancelado) {
                    setCargando(false);
                }
            }
        }

        if (url) fetchData();

        return () => { cancelado = true; };
    }, [url]);

    return { data, cargando, error, refetch: () => window.location.reload() };
}

// ===== COMPONENTE: Productos desde API =====
function ProductosAPI() {
    const { data, cargando, error } = useApi('http://localhost:3000/api/productos');

    if (cargando) return (
        <div className="loading">
            <div className="spinner"></div>
            <p>Cargando productos...</p>
        </div>
    );

    if (error) return (
        <div className="error">
            <p>Error al cargar: {error}</p>
            <button onClick={() => window.location.reload()}>Reintentar</button>
        </div>
    );

    const productos = data?.productos || data || [];

    return (
        <div className="productos-grid">
            {productos.map(p => (
                <div key={p.id} className="producto-card">
                    <h3>{p.nombre}</h3>
                    <p className="precio">${p.precio}</p>
                    <span className="badge">{p.categoria}</span>
                </div>
            ))}
        </div>
    );
}

// ===== COMPONENTE: CRUD COMPLETO =====
function CrudProductos() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);
    const [form, setForm] = useState({ nombre: '', precio: '', categoria: '' });

    const API = 'http://localhost:3000/api/productos';

    // Cargar al montar
    useEffect(() => {
        cargarProductos();
    }, []);

    async function cargarProductos() {
        setCargando(true);
        try {
            const res = await fetch(API);
            const data = await res.json();
            setProductos(data.productos || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }

    async function crearProducto(e) {
        e.preventDefault();
        try {
            const res = await fetch(API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nombre: form.nombre,
                    precio: parseFloat(form.precio),
                    categoria: form.categoria
                })
            });

            if (!res.ok) throw new Error('Error al crear');

            setForm({ nombre: '', precio: '', categoria: '' });
            await cargarProductos();
        } catch (err) {
            alert('Error: ' + err.message);
        }
    }

    async function eliminarProducto(id) {
        if (!confirm('Eliminar?')) return;
        try {
            await fetch(`${API}/${id}`, { method: 'DELETE' });
            await cargarProductos();
        } catch (err) {
            alert('Error: ' + err.message);
        }
    }

    return (
        <div>
            <h2>Gestion de Productos</h2>

            <form onSubmit={crearProducto}>
                <input
                    value={form.nombre}
                    onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                    placeholder="Nombre"
                    required
                />
                <input
                    type="number"
                    value={form.precio}
                    onChange={e => setForm(f => ({ ...f, precio: e.target.value }))}
                    placeholder="Precio"
                    required
                />
                <input
                    value={form.categoria}
                    onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}
                    placeholder="Categoria"
                    required
                />
                <button type="submit">Crear</button>
            </form>

            {cargando ? <p>Cargando...</p> : (
                <table>
                    <thead>
                        <tr><th>Nombre</th><th>Precio</th><th>Acciones</th></tr>
                    </thead>
                    <tbody>
                        {productos.map(p => (
                            <tr key={p.id}>
                                <td>{p.nombre}</td>
                                <td>${p.precio}</td>
                                <td>
                                    <button onClick={() => eliminarProducto(p.id)}>
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

// ===== ENVIO DE FORMULARIO CON ARCHIVO =====
function UploadForm() {
    const [archivo, setArchivo] = useState(null);
    const [titulo, setTitulo] = useState('');
    const [subiendo, setSubiendo] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        if (!archivo || !titulo) return;

        setSubiendo(true);

        const formData = new FormData();
        formData.append('archivo', archivo);
        formData.append('titulo', titulo);

        try {
            const res = await fetch('http://localhost:3000/api/archivos', {
                method: 'POST',
                body: formData // No necesita Content-Type, fetch lo pone con boundary
            });
            const data = await res.json();
            alert('Subido: ' + JSON.stringify(data));
            setTitulo('');
            setArchivo(null);
        } catch (err) {
            alert('Error: ' + err.message);
        } finally {
            setSubiendo(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                value={titulo}
                onChange={e => setTitulo(e.target.value)}
                placeholder="Titulo del archivo"
            />
            <input
                type="file"
                onChange={e => setArchivo(e.target.files[0])}
                accept="image/*"
            />
            <button type="submit" disabled={subiendo}>
                {subiendo ? 'Subiendo...' : 'Subir'}
            </button>
        </form>
    );
}

export { useApi, ProductosAPI, CrudProductos, UploadForm };
