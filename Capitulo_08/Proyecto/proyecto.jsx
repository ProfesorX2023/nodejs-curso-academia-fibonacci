// Proyecto Capitulo 8: React Shop Components
// Nombre: ReactShop
// Descripcion: Tienda online completa con React (componentes, estado, efectos)

import React, { useState, useEffect } from 'react';
import './App.css'; // Los estilos se incluyen abajo

// ===================== COMPONENTES =====================

// Header con carrito
function Header({ carrito, onVerCarrito }) {
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);

    return (
        <header className="shop-header">
            <h1>ReactShop</h1>
            <button className="carrito-btn" onClick={onVerCarrito}>
                <span>Carrito</span>
                {totalItems > 0 && <span className="carrito-badge">{totalItems}</span>}
            </button>
        </header>
    );
}

// Card de producto
function ProductoCard({ producto, onAgregar }) {
    return (
        <div className="producto-card">
            <div className="producto-img-placeholder">
                {producto.categoria[0]}
            </div>
            <div className="producto-info">
                <span className="categoria-tag">{producto.categoria}</span>
                <h3>{producto.nombre}</h3>
                <p className="producto-desc">{producto.descripcion}</p>
                <div className="producto-footer">
                    <span className="precio">${producto.precio}</span>
                    <button 
                        className="btn-agregar"
                        onClick={() => onAgregar(producto)}
                        disabled={!producto.enStock}
                    >
                        {producto.enStock ? 'Agregar' : 'Agotado'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// Lista de productos con filtros
function Productos({ productos, onAgregar }) {
    const [categoria, setCategoria] = useState('todas');
    const [busqueda, setBusqueda] = useState('');

    const categorias = ['todas', ...new Set(productos.map(p => p.categoria))];

    const filtrados = productos.filter(p => {
        const porCategoria = categoria === 'todas' || p.categoria === categoria;
        const porBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
        return porCategoria && porBusqueda;
    });

    return (
        <section className="productos-section">
            <div className="filtros">
                <input 
                    type="text" 
                    placeholder="Buscar productos..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                    className="buscador"
                />
                <div className="categoria-filtros">
                    {categorias.map(cat => (
                        <button
                            key={cat}
                            className={categoria === cat ? 'activo' : ''}
                            onClick={() => setCategoria(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid-productos">
                {filtrados.map(p => (
                    <ProductoCard key={p.id} producto={p} onAgregar={onAgregar} />
                ))}
            </div>

            {filtrados.length === 0 && (
                <p className="sin-resultados">No se encontraron productos</p>
            )}
        </section>
    );
}

// Modal del carrito
function CarritoModal({ carrito, visible, onCerrar, onActualizarCantidad, onEliminar }) {
    if (!visible) return null;

    const total = carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);

    return (
        <div className="modal-overlay" onClick={onCerrar}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <h2>Tu Carrito</h2>
                <button className="btn-cerrar" onClick={onCerrar}>&times;</button>

                {carrito.length === 0 ? (
                    <p className="vacio">El carrito esta vacio</p>
                ) : (
                    <>
                        <ul className="carrito-lista">
                            {carrito.map(item => (
                                <li key={item.id} className="carrito-item">
                                    <div>
                                        <h4>{item.nombre}</h4>
                                        <p>${item.precio} c/u</p>
                                    </div>
                                    <div className="cantidad-control">
                                        <button onClick={() => onActualizarCantidad(item.id, -1)}>-</button>
                                        <span>{item.cantidad}</span>
                                        <button onClick={() => onActualizarCantidad(item.id, 1)}>+</button>
                                    </div>
                                    <button className="btn-eliminar" onClick={() => onEliminar(item.id)}>
                                        &times;
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <div className="carrito-total">
                            <strong>Total: ${total.toFixed(2)}</strong>
                            <button className="btn-checkout">Pagar</button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

// ===================== APP PRINCIPAL =====================

function App() {
    const [carrito, setCarrito] = useState([]);
    const [modalCarrito, setModalCarrito] = useState(false);
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);

    // Cargar productos (simulando API)
    useEffect(() => {
        setTimeout(() => {
            setProductos([
                { id: 1, nombre: "Laptop Gamer Pro", precio: 35000, categoria: "Tecnologia", enStock: true, descripcion: "RTX 4060, 16GB RAM" },
                { id: 2, nombre: "Mouse Inalambrico", precio: 599, categoria: "Tecnologia", enStock: true, descripcion: "Sensor optico 16000 DPI" },
                { id: 3, nombre: "Teclado Mecanico", precio: 1899, categoria: "Tecnologia", enStock: true, descripcion: "Switches rojos RGB" },
                { id: 4, nombre: "Monitor 27"", precio: 4500, categoria: "Tecnologia", enStock: false, descripcion: "144Hz 1ms IPS" },
                { id: 5, nombre: "Silla Gamer", precio: 4200, categoria: "Muebles", enStock: true, descripcion: "Reclinable con lumbar" },
                { id: 6, nombre: "Escritorio", precio: 2800, categoria: "Muebles", enStock: true, descripcion: "160x80cm ajustable" },
                { id: 7, nombre: "Webcam HD", precio: 899, categoria: "Tecnologia", enStock: true, descripcion: "1080p 60fps" },
                { id: 8, nombre: "Audifonos", precio: 1299, categoria: "Tecnologia", enStock: true, descripcion: "Cancelacion de ruido" }
            ]);
            setCargando(false);
        }, 800);
    }, []);

    const agregarAlCarrito = (producto) => {
        setCarrito(prev => {
            const existe = prev.find(item => item.id === producto.id);
            if (existe) {
                return prev.map(item =>
                    item.id === producto.id
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                );
            }
            return [...prev, { ...producto, cantidad: 1 }];
        });
    };

    const actualizarCantidad = (id, delta) => {
        setCarrito(prev => prev.map(item => {
            if (item.id === id) {
                const nuevaCantidad = Math.max(0, item.cantidad + delta);
                return { ...item, cantidad: nuevaCantidad };
            }
            return item;
        }).filter(item => item.cantidad > 0));
    };

    const eliminarDelCarrito = (id) => {
        setCarrito(prev => prev.filter(item => item.id !== id));
    };

    if (cargando) {
        return (
            <div className="loading-full">
                <div className="spinner"></div>
                <p>Cargando tienda...</p>
            </div>
        );
    }

    return (
        <div className="app">
            <Header carrito={carrito} onVerCarrito={() => setModalCarrito(true)} />
            <Productos productos={productos} onAgregar={agregarAlCarrito} />
            <CarritoModal 
                carrito={carrito}
                visible={modalCarrito}
                onCerrar={() => setModalCarrito(false)}
                onActualizarCantidad={actualizarCantidad}
                onEliminar={eliminarDelCarrito}
            />
        </div>
    );
}

// Estilos inline (en produccion usarias un archivo CSS separado)
const estilos = `
.app { min-height: 100vh; background: #f5f7fa; }
.shop-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 32px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
.shop-header h1 { margin: 0; font-size: 24px; }
.carrito-btn { background: rgba(255,255,255,0.2); border: none; color: white; padding: 10px 20px; border-radius: 8px; cursor: pointer; position: relative; }
.carrito-badge { position: absolute; top: -6px; right: -6px; background: #e74c3c; color: white; border-radius: 50%; width: 20px; height: 20px; font-size: 12px; display: flex; align-items: center; justify-content: center; }
.productos-section { padding: 24px 32px; }
.filtros { margin-bottom: 24px; }
.buscador { width: 100%; max-width: 400px; padding: 10px 16px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 15px; margin-bottom: 12px; }
.categoria-filtros { display: flex; gap: 8px; flex-wrap: wrap; }
.categoria-filtros button { padding: 8px 16px; border: 1px solid #ddd; background: white; border-radius: 20px; cursor: pointer; transition: all 0.2s; }
.categoria-filtros button.activo { background: #667eea; color: white; border-color: #667eea; }
.grid-productos { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }
.producto-card { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); transition: all 0.2s; }
.producto-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.12); transform: translateY(-4px); }
.producto-img-placeholder { height: 160px; background: linear-gradient(135deg, #667eea22, #764ba222); display: flex; align-items: center; justify-content: center; font-size: 48px; color: #667eea; }
.producto-info { padding: 16px; }
.categoria-tag { font-size: 11px; color: #667eea; text-transform: uppercase; letter-spacing: 0.5px; }
.producto-info h3 { margin: 4px 0; font-size: 16px; }
.producto-desc { font-size: 13px; color: #888; margin-bottom: 12px; }
.producto-footer { display: flex; justify-content: space-between; align-items: center; }
.precio { font-size: 18px; font-weight: 700; color: #667eea; }
.btn-agregar { padding: 8px 16px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; }
.btn-agregar:disabled { opacity: 0.5; cursor: not-allowed; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: white; border-radius: 16px; padding: 24px; width: 90%; max-width: 500px; max-height: 80vh; overflow-y: auto; position: relative; }
.btn-cerrar { position: absolute; top: 16px; right: 16px; background: none; border: none; font-size: 24px; cursor: pointer; color: #888; }
.carrito-lista { list-style: none; padding: 0; }
.carrito-item { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #eee; }
.carrito-item h4 { margin: 0; font-size: 14px; }
.carrito-item p { margin: 0; font-size: 12px; color: #888; }
.cantidad-control { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.cantidad-control button { width: 28px; height: 28px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
.btn-eliminar { color: #e74c3c; background: none; border: none; font-size: 20px; cursor: pointer; }
.carrito-total { display: flex; justify-content: space-between; align-items: center; padding-top: 16px; }
.btn-checkout { padding: 12px 24px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; }
.loading-full { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
.spinner { width: 40px; height: 40px; border: 4px solid #e0e0e0; border-top-color: #667eea; border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.sin-resultados { text-align: center; padding: 40px; color: #888; }
`;

// Agregar estilos al documento
if (typeof document !== 'undefined') {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = estilos;
    document.head.appendChild(styleSheet);
}

export default App;
