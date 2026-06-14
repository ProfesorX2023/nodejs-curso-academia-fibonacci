// Algoritmo 3: CRUD Completo con Custom Hooks
// Descripcion: Componente CRUD usando hooks personalizados

import React, { useState } from 'react';
import { useFetch, useForm } from './hooks';

// ===== COMPONENTE CRUD =====
function CrudProductos() {
    const { data, cargando, error, refetch } = useFetch('http://localhost:3000/api/productos');
    const [modo, setModo] = useState('lista'); // lista, crear, editar
    const [editando, setEditando] = useState(null);
    const [eliminando, setEliminando] = useState(null);

    const productos = data?.productos || [];

    if (cargando) return <div className="loading">Cargando productos...</div>;
    if (error) return <div className="error">Error: {error}</div>;

    return (
        <div className="crud-container">
            <div className="crud-header">
                <h1>Productos</h1>
                <button onClick={() => { setModo('crear'); setEditando(null); }} className="btn-primary">
                    + Nuevo Producto
                </button>
            </div>

            {modo === 'lista' && (
                <TablaProductos 
                    productos={productos} 
                    onEditar={(p) => { setEditando(p); setModo('editar'); }}
                    onEliminar={setEliminando}
                />
            )}

            {modo === 'crear' && (
                <FormProducto 
                    onGuardar={async (datos) => {
                        await fetch('http://localhost:3000/api/productos', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(datos)
                        });
                        setModo('lista');
                        refetch();
                    }}
                    onCancelar={() => setModo('lista')}
                />
            )}

            {modo === 'editar' && editando && (
                <FormProducto 
                    producto={editando}
                    onGuardar={async (datos) => {
                        await fetch(`http://localhost:3000/api/productos/${editando.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(datos)
                        });
                        setModo('lista');
                        setEditando(null);
                        refetch();
                    }}
                    onCancelar={() => { setModo('lista'); setEditando(null); }}
                />
            )}

            {eliminando && (
                <ModalConfirmar
                    titulo="Eliminar Producto"
                    mensaje={`Estas seguro de eliminar "${eliminando.nombre}"?`}
                    onConfirmar={async () => {
                        await fetch(`http://localhost:3000/api/productos/${eliminando.id}`, { method: 'DELETE' });
                        setEliminando(null);
                        refetch();
                    }}
                    onCancelar={() => setEliminando(null)}
                />
            )}
        </div>
    );
}

// Tabla
function TablaProductos({ productos, onEditar, onEliminar }) {
    return (
        <table className="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Precio</th>
                    <th>Categoria</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                {productos.map(p => (
                    <tr key={p.id}>
                        <td>{p.id}</td>
                        <td>{p.nombre}</td>
                        <td>${p.precio}</td>
                        <td>{p.categoria_nombre || p.categoria}</td>
                        <td>
                            <button onClick={() => onEditar(p)} className="btn-edit">Editar</button>
                            <button onClick={() => onEliminar(p)} className="btn-delete">Eliminar</button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

// Formulario con useForm
function FormProducto({ producto, onGuardar, onCancelar }) {
    const validar = (valores) => {
        const errores = {};
        if (!valores.nombre?.trim()) errores.nombre = 'Nombre requerido';
        if (!valores.precio || valores.precio <= 0) errores.precio = 'Precio invalido';
        if (!valores.categoria_id) errores.categoria_id = 'Categoria requerida';
        return errores;
    };

    const { valores, errores, handleChange, handleBlur, esValido } = useForm(
        {
            nombre: producto?.nombre || '',
            descripcion: producto?.descripcion || '',
            precio: producto?.precio || '',
            stock: producto?.stock || 0,
            categoria_id: producto?.categoria_id || ''
        },
        validar
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!esValido()) return;
        onGuardar({
            ...valores,
            precio: parseFloat(valores.precio),
            stock: parseInt(valores.stock),
            categoria_id: parseInt(valores.categoria_id)
        });
    };

    return (
        <form onSubmit={handleSubmit} className="form-card">
            <h2>{producto ? 'Editar' : 'Nuevo'} Producto</h2>

            <div className="form-group">
                <label>Nombre *</label>
                <input name="nombre" value={valores.nombre} onChange={handleChange} onBlur={handleBlur} className={errores.nombre ? 'error' : ''} />
                {errores.nombre && <span className="error-msg">{errores.nombre}</span>}
            </div>

            <div className="form-group">
                <label>Descripcion</label>
                <textarea name="descripcion" value={valores.descripcion} onChange={handleChange} rows="3" />
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label>Precio *</label>
                    <input type="number" name="precio" value={valores.precio} onChange={handleChange} onBlur={handleBlur} className={errores.precio ? 'error' : ''} />
                    {errores.precio && <span className="error-msg">{errores.precio}</span>}
                </div>
                <div className="form-group">
                    <label>Stock</label>
                    <input type="number" name="stock" value={valores.stock} onChange={handleChange} />
                </div>
            </div>

            <div className="form-group">
                <label>Categoria ID *</label>
                <input type="number" name="categoria_id" value={valores.categoria_id} onChange={handleChange} onBlur={handleBlur} className={errores.categoria_id ? 'error' : ''} />
                {errores.categoria_id && <span className="error-msg">{errores.categoria_id}</span>}
            </div>

            <div className="form-actions">
                <button type="button" onClick={onCancelar} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-primary">{producto ? 'Actualizar' : 'Crear'}</button>
            </div>
        </form>
    );
}

// Modal de confirmacion
function ModalConfirmar({ titulo, mensaje, onConfirmar, onCancelar }) {
    return (
        <div className="modal-overlay">
            <div className="modal-confirm">
                <h3>{titulo}</h3>
                <p>{mensaje}</p>
                <div className="modal-actions">
                    <button onClick={onCancelar} className="btn-secondary">Cancelar</button>
                    <button onClick={onConfirmar} className="btn-danger">Eliminar</button>
                </div>
            </div>
        </div>
    );
}

export default CrudProductos;
