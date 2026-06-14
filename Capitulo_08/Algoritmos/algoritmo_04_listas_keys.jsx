// Algoritmo 4: Renderizado de Listas y Keys
// Descripcion: Diferentes formas de renderizar listas en React

import React, { useState } from 'react';

// ===== LISTA BASICA =====
function ListaSimple({ items }) {
    return (
        <ul>
            {items.map((item, index) => (
                <li key={item.id || index}>{item.nombre}</li>
            ))}
        </ul>
    );
}

// ===== LISTA INTERACTIVA =====
function ListaTareas({ tareas, onToggle, onEliminar, onEditar }) {
    return (
        <div className="lista-tareas">
            {tareas.map(tarea => (
                <div 
                    key={tarea.id} 
                    className={`tarea ${tarea.completada ? 'completada' : ''}`}
                >
                    <input
                        type="checkbox"
                        checked={tarea.completada}
                        onChange={() => onToggle(tarea.id)}
                    />
                    <span className="tarea-titulo">{tarea.titulo}</span>
                    <button onClick={() => onEditar(tarea.id)}>Editar</button>
                    <button onClick={() => onEliminar(tarea.id)}>Eliminar</button>
                </div>
            ))}
        </div>
    );
}

// ===== LISTA CON FILTROS Y ORDENAMIENTO =====
function ListaProductos({ productos }) {
    const [filtro, setFiltro] = useState('');
    const [ordenarPor, setOrdenarPor] = useState('nombre');
    const [direccion, setDireccion] = useState('asc');

    const productosFiltrados = productos
        .filter(p => 
            p.nombre.toLowerCase().includes(filtro.toLowerCase()) ||
            p.categoria.toLowerCase().includes(filtro.toLowerCase())
        )
        .sort((a, b) => {
            const factor = direccion === 'asc' ? 1 : -1;
            if (a[ordenarPor] < b[ordenarPor]) return -1 * factor;
            if (a[ordenarPor] > b[ordenarPor]) return 1 * factor;
            return 0;
        });

    return (
        <div>
            <input 
                value={filtro} 
                onChange={e => setFiltro(e.target.value)}
                placeholder="Filtrar productos..."
            />
            <select value={ordenarPor} onChange={e => setOrdenarPor(e.target.value)}>
                <option value="nombre">Nombre</option>
                <option value="precio">Precio</option>
                <option value="categoria">Categoria</option>
            </select>
            <button onClick={() => setDireccion(d => d === 'asc' ? 'desc' : 'asc')}>
                {direccion === 'asc' ? '↑' : '↓'}
            </button>

            <p>{productosFiltrados.length} productos</p>

            <table>
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>Categoria</th>
                        <th>Precio</th>
                        <th>Stock</th>
                    </tr>
                </thead>
                <tbody>
                    {productosFiltrados.map(producto => (
                        <tr key={producto.id}>
                            <td>{producto.nombre}</td>
                            <td>{producto.categoria}</td>
                            <td>${producto.precio}</td>
                            <td>{producto.stock}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {productosFiltrados.length === 0 && (
                <p className="vacio">No se encontraron productos</p>
            )}
        </div>
    );
}

// ===== LISTA VIRTUALIZADA (renderizado parcial) =====
function ListaPaginada({ items, porPagina = 10 }) {
    const [pagina, setPagina] = useState(1);
    const totalPaginas = Math.ceil(items.length / porPagina);

    const itemsVisibles = items.slice(
        (pagina - 1) * porPagina,
        pagina * porPagina
    );

    return (
        <div>
            <ul>
                {itemsVisibles.map(item => (
                    <li key={item.id}>{item.nombre}</li>
                ))}
            </ul>

            <div className="paginacion">
                <button 
                    onClick={() => setPagina(p => Math.max(1, p - 1))}
                    disabled={pagina === 1}
                >
                    Anterior
                </button>
                <span>Pagina {pagina} de {totalPaginas}</span>
                <button 
                    onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                    disabled={pagina === totalPaginas}
                >
                    Siguiente
                </button>
            </div>
        </div>
    );
}

// ===== LISTA ARRASTRABLE =====
function ListaOrdenable({ items, onReordenar }) {
    const [arrastrando, setArrastrando] = useState(null);

    const handleDragStart = (index) => {
        setArrastrando(index);
    };

    const handleDragOver = (e, index) => {
        e.preventDefault();
        if (arrastrando === null || arrastrando === index) return;

        const nuevos = [...items];
        const [item] = nuevos.splice(arrastrando, 1);
        nuevos.splice(index, 0, item);

        setArrastrando(index);
        onReordenar(nuevos);
    };

    return (
        <ul className="lista-ordenable">
            {items.map((item, index) => (
                <li
                    key={item.id}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={e => handleDragOver(e, index)}
                    className={arrastrando === index ? 'arrastrando' : ''}
                >
                    ☰ {item.nombre}
                </li>
            ))}
        </ul>
    );
}

export { ListaSimple, ListaTareas, ListaProductos, ListaPaginada, ListaOrdenable };
