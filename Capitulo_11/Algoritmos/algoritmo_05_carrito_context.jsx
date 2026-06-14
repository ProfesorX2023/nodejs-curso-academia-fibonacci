// Algoritmo 5: Carrito de Compras con Context
// Descripcion: Sistema de carrito usando Context API y useReducer

import React, { createContext, useContext, useReducer, useCallback } from 'react';

// ===== ESTADOS =====
const CarritoContext = createContext(null);

// ===== REDUCER =====
const acciones = {
    AGREGAR: 'AGREGAR',
    ELIMINAR: 'ELIMINAR',
    ACTUALIZAR_CANTIDAD: 'ACTUALIZAR_CANTIDAD',
    VACIAR: 'VACIAR',
    SET_CARRITO: 'SET_CARRITO'
};

function carritoReducer(estado, accion) {
    switch (accion.type) {
        case acciones.AGREGAR: {
            const existe = estado.items.find(i => i.id === accion.item.id);
            if (existe) {
                return {
                    ...estado,
                    items: estado.items.map(i =>
                        i.id === accion.item.id
                            ? { ...i, cantidad: i.cantidad + (accion.item.cantidad || 1) }
                            : i
                    )
                };
            }
            return {
                ...estado,
                items: [...estado.items, { ...accion.item, cantidad: accion.item.cantidad || 1 }]
            };
        }

        case acciones.ELIMINAR:
            return {
                ...estado,
                items: estado.items.filter(i => i.id !== accion.id)
            };

        case acciones.ACTUALIZAR_CANTIDAD:
            if (accion.cantidad <= 0) {
                return { ...estado, items: estado.items.filter(i => i.id !== accion.id) };
            }
            return {
                ...estado,
                items: estado.items.map(i =>
                    i.id === accion.id ? { ...i, cantidad: accion.cantidad } : i
                )
            };

        case acciones.VACIAR:
            return { ...estado, items: [] };

        case acciones.SET_CARRITO:
            return { ...estado, items: accion.items };

        default:
            return estado;
    }
}

// ===== PROVIDER =====
export function CarritoProvider({ children }) {
    const [estado, dispatch] = useReducer(carritoReducer, { items: [] });

    const totalItems = estado.items.reduce((sum, i) => sum + i.cantidad, 0);
    const totalPrecio = estado.items.reduce((sum, i) => sum + (i.precio * i.cantidad), 0);

    const agregar = useCallback((item) => {
        dispatch({ type: acciones.AGREGAR, item });
    }, []);

    const eliminar = useCallback((id) => {
        dispatch({ type: acciones.ELIMINAR, id });
    }, []);

    const actualizarCantidad = useCallback((id, cantidad) => {
        dispatch({ type: acciones.ACTUALIZAR_CANTIDAD, id, cantidad });
    }, []);

    const vaciar = useCallback(() => {
        dispatch({ type: acciones.VACIAR });
    }, []);

    const valor = {
        items: estado.items,
        totalItems,
        totalPrecio,
        agregar,
        eliminar,
        actualizarCantidad,
        vaciar
    };

    return (
        <CarritoContext.Provider value={valor}>
            {children}
        </CarritoContext.Provider>
    );
}

export const useCarrito = () => useContext(CarritoContext);

// ===== COMPONENTES =====

function CarritoSidebar({ abierto, onCerrar }) {
    const { items, totalItems, totalPrecio, eliminar, actualizarCantidad } = useCarrito();

    return (
        <>
            {abierto && <div className="overlay" onClick={onCerrar} />}
            <aside className={`carrito-sidebar ${abierto ? 'abierto' : ''}`}>
                <div className="carrito-header">
                    <h3>Carrito ({totalItems})</h3>
                    <button onClick={onCerrar}>&times;</button>
                </div>

                {items.length === 0 ? (
                    <p className="vacio">El carrito esta vacio</p>
                ) : (
                    <>
                        <ul className="carrito-items">
                            {items.map(item => (
                                <li key={item.id} className="carrito-item">
                                    <div>
                                        <h4>{item.nombre}</h4>
                                        <p>${item.precio}</p>
                                    </div>
                                    <div className="cantidad-control">
                                        <button onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}>-</button>
                                        <span>{item.cantidad}</span>
                                        <button onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}>+</button>
                                    </div>
                                    <button onClick={() => eliminar(item.id)} className="btn-eliminar">&times;</button>
                                </li>
                            ))}
                        </ul>
                        <div className="carrito-footer">
                            <strong>Total: ${totalPrecio.toFixed(2)}</strong>
                            <button className="btn-checkout">Pagar</button>
                        </div>
                    </>
                )}
            </aside>
        </>
    );
}

function BotonCarrito({ onClick }) {
    const { totalItems } = useCarrito();

    return (
        <button onClick={onClick} className="btn-carrito">
            Carrito
            {totalItems > 0 && <span className="badge">{totalItems}</span>}
        </button>
    );
}

export { CarritoSidebar, BotonCarrito, acciones };
