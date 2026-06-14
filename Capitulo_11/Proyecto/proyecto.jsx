// Proyecto Capitulo 11: E-Commerce React Frontend
// Nombre: ShopReact
// Descripcion: Tienda online completa en React conectada a API

import React, { createContext, useContext, useState, useReducer, useCallback, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useParams } from 'react-router-dom';

// ===================== CONTEXT: AUTH =====================
const AuthContext = createContext(null);
function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        const u = localStorage.getItem('usuario');
        return u ? JSON.parse(u) : null;
    });
    const login = (u) => { setUsuario(u); localStorage.setItem('usuario', JSON.stringify(u)); localStorage.setItem('token', u.token); };
    const logout = () => { setUsuario(null); localStorage.removeItem('usuario'); localStorage.removeItem('token'); };
    return <AuthContext.Provider value={{ usuario, estaAutenticado: !!usuario, login, logout }}>{children}</AuthContext.Provider>;
}
const useAuth = () => useContext(AuthContext);

// ===================== CONTEXT: CARRITO =====================
const CarritoContext = createContext(null);
function carritoReducer(state, action) {
    switch(action.type) {
        case 'AGREGAR': {
            const existe = state.find(i => i.id === action.item.id);
            if (existe) return state.map(i => i.id === action.item.id ? {...i, cantidad: i.cantidad + 1} : i);
            return [...state, {...action.item, cantidad: 1}];
        }
        case 'ELIMINAR': return state.filter(i => i.id !== action.id);
        case 'ACTUALIZAR': return action.cantidad <= 0 ? state.filter(i => i.id !== action.id) : state.map(i => i.id === action.id ? {...i, cantidad: action.cantidad} : i);
        case 'VACIAR': return [];
        default: return state;
    }
}
function CarritoProvider({ children }) {
    const [items, dispatch] = useReducer(carritoReducer, []);
    const totalItems = items.reduce((s, i) => s + i.cantidad, 0);
    const totalPrecio = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
    return <CarritoContext.Provider value={{ items, totalItems, totalPrecio, dispatch }}>{children}</CarritoContext.Provider>;
}
const useCarrito = () => useContext(CarritoContext);

// ===================== API =====================
const API = 'http://localhost:3000/api';
async function apiGet(endpoint) {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API}${endpoint}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    return res.json();
}

// ===================== COMPONENTES =====================

function Header() {
    const { usuario, estaAutenticado, logout } = useAuth();
    const { totalItems } = useCarrito();
    const [menuAbierto, setMenuAbierto] = useState(false);
    return (
        <header className="shop-header">
            <Link to="/" className="logo">ShopReact</Link>
            <nav className="nav">
                <Link to="/">Inicio</Link>
                <Link to="/carrito">Carrito ({totalItems})</Link>
                {estaAutenticado ? (
                    <>
                        <span>Hola, {usuario.nombre}</span>
                        <button onClick={logout} className="btn-link">Salir</button>
                    </>
                ) : (
                    <Link to="/login">Ingresar</Link>
                )}
            </nav>
        </header>
    );
}

// Home - Lista de productos
function HomePage() {
    const [productos, setProductos] = useState([]);
    const [categoria, setCategoria] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const { dispatch } = useCarrito();

    useEffect(() => { cargar(); }, []);

    async function cargar() {
        setCargando(true);
        const data = await apiGet('/productos');
        setProductos(data.productos || []);
        setCargando(false);
    }

    const categorias = [...new Set(productos.map(p => p.categoria_nombre || p.categoria))];
    const filtrados = productos.filter(p => {
        const okCat = !categoria || (p.categoria_nombre || p.categoria) === categoria;
        const okBus = !busqueda || p.nombre.toLowerCase().includes(busqueda.toLowerCase());
        return okCat && okBus;
    });

    if (cargando) return <div className="loading"><div className="spinner"></div></div>;

    return (
        <div className="page">
            <div className="filtros-bar">
                <input type="text" placeholder="Buscar..." value={busqueda} onChange={e => setBusqueda(e.target.value)} className="search-input" />
                <div className="cat-filters">
                    <button className={!categoria ? 'active' : ''} onClick={() => setCategoria('')}>Todas</button>
                    {categorias.map(c => <button key={c} className={categoria === c ? 'active' : ''} onClick={() => setCategoria(c)}>{c}</button>)}
                </div>
            </div>
            <div className="products-grid">
                {filtrados.map(p => (
                    <div key={p.id} className="product-card">
                        <Link to={`/producto/${p.id}`}>
                            <div className="product-img">{(p.categoria_nombre || p.categoria)?.[0]}</div>
                            <h3>{p.nombre}</h3>
                            <p className="product-cat">{p.categoria_nombre || p.categoria}</p>
                            <p className="product-price">${p.precio}</p>
                        </Link>
                        <button onClick={() => { dispatch({type: 'AGREGAR', item: p}); }} className="btn-add">
                            Agregar al Carrito
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Producto detalle
function ProductoPage() {
    const { id } = useParams();
    const [producto, setProducto] = useState(null);
    const { dispatch } = useCarrito();

    useEffect(() => { apiGet(`/productos/${id}`).then(d => setProducto(d.producto)); }, [id]);

    if (!producto) return <div className="loading">Cargando...</div>;

    return (
        <div className="page product-detail">
            <div className="detail-layout">
                <div className="detail-img">{(producto.categoria_nombre || producto.categoria)?.[0]}</div>
                <div className="detail-info">
                    <span className="cat-badge">{producto.categoria_nombre || producto.categoria}</span>
                    <h1>{producto.nombre}</h1>
                    <p className="detail-desc">{producto.descripcion}</p>
                    <p className="detail-price">${producto.precio}</p>
                    <button onClick={() => dispatch({type: 'AGREGAR', item: producto})} className="btn-primary btn-lg">
                        Agregar al Carrito
                    </button>
                </div>
            </div>
        </div>
    );
}

// Carrito
function CarritoPage() {
    const { items, totalPrecio, dispatch } = useCarrito();
    const { estaAutenticado } = useAuth();

    if (items.length === 0) return <div className="page"><h1>Carrito</h1><p className="empty">Tu carrito esta vacio</p></div>;

    return (
        <div className="page">
            <h1>Carrito de Compras</h1>
            <div className="cart-layout">
                <div className="cart-items">
                    {items.map(item => (
                        <div key={item.id} className="cart-item">
                            <div>
                                <h4>{item.nombre}</h4>
                                <p>${item.precio}</p>
                            </div>
                            <div className="qty-control">
                                <button onClick={() => dispatch({type: 'ACTUALIZAR', id: item.id, cantidad: item.cantidad - 1})}>-</button>
                                <span>{item.cantidad}</span>
                                <button onClick={() => dispatch({type: 'ACTUALIZAR', id: item.id, cantidad: item.cantidad + 1})}>+</button>
                            </div>
                            <button onClick={() => dispatch({type: 'ELIMINAR', id: item.id})} className="btn-delete">Eliminar</button>
                        </div>
                    ))}
                </div>
                <div className="cart-summary">
                    <h3>Resumen</h3>
                    <p>Total: <strong>${totalPrecio.toFixed(2)}</strong></p>
                    {estaAutenticado ? (
                        <button className="btn-primary btn-lg" onClick={async () => {
                            await fetch(`${API}/ordenes`, { method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }});
                            dispatch({type: 'VACIAR'});
                            alert('Orden creada!');
                        }}>Confirmar Compra</button>
                    ) : (
                        <Link to="/login" className="btn-primary btn-lg">Inicia sesion para comprar</Link>
                    )}
                </div>
            </div>
        </div>
    );
}

// Login
function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        const res = await fetch(`${API}/auth/login`, {
            method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(form)
        });
        const data = await res.json();
        if (data.ok) { login(data.usuario); navigate('/'); }
        else setError(data.error || 'Error');
    }

    return (
        <div className="page login-page">
            <div className="login-card">
                <h1>Iniciar Sesion</h1>
                {error && <div className="alert-error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <input type="email" placeholder="Email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
                    <input type="password" placeholder="Password" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} required />
                    <button type="submit" className="btn-primary btn-lg">Ingresar</button>
                </form>
                <p>Prueba: admin@shop.com / 123456 (admin) o user@shop.com / 123456</p>
            </div>
        </div>
    );
}

// ===================== APP =====================
import { useNavigate } from 'react-router-dom';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CarritoProvider>
                    <div className="app">
                        <Header />
                        <main>
                            <Routes>
                                <Route path="/" element={<HomePage />} />
                                <Route path="/producto/:id" element={<ProductoPage />} />
                                <Route path="/carrito" element={<CarritoPage />} />
                                <Route path="/login" element={<LoginPage />} />
                            </Routes>
                        </main>
                    </div>
                </CarritoProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

// Estilos
const estilos = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f5f7fa; color: #333; }
a { text-decoration: none; color: inherit; }
.app { min-height: 100vh; }

/* Header */
.shop-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 32px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; }
.logo { font-size: 24px; font-weight: 700; color: white; }
.nav { display: flex; gap: 24px; align-items: center; }
.nav a, .nav span, .btn-link { color: white; background: none; border: none; font-size: 14px; cursor: pointer; }

/* Page */
.page { max-width: 1200px; margin: 0 auto; padding: 24px; }
.loading { display: flex; justify-content: center; align-items: center; min-height: 60vh; }
.spinner { width: 40px; height: 40px; border: 4px solid #e0e0e0; border-top-color: #667eea; border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Filtros */
.filtros-bar { margin-bottom: 24px; }
.search-input { width: 100%; max-width: 400px; padding: 10px 16px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 15px; margin-bottom: 12px; }
.cat-filters { display: flex; gap: 8px; flex-wrap: wrap; }
.cat-filters button { padding: 8px 16px; border: 1px solid #ddd; background: white; border-radius: 20px; cursor: pointer; transition: all 0.2s; }
.cat-filters button.active { background: #667eea; color: white; border-color: #667eea; }

/* Grid */
.products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }
.product-card { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06); transition: all 0.2s; }
.product-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.12); transform: translateY(-4px); }
.product-img { height: 180px; background: linear-gradient(135deg, #667eea22, #764ba222); display: flex; align-items: center; justify-content: center; font-size: 64px; color: #667eea; }
.product-card h3 { padding: 12px 16px 4px; font-size: 16px; }
.product-cat { padding: 0 16px; font-size: 12px; color: #667eea; text-transform: uppercase; }
.product-price { padding: 4px 16px 12px; font-size: 20px; font-weight: 700; color: #667eea; }
.btn-add { width: 100%; padding: 12px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; cursor: pointer; font-weight: 500; }

/* Detail */
.detail-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: start; }
.detail-img { height: 400px; background: linear-gradient(135deg, #667eea22, #764ba222); border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 120px; color: #667eea; }
.detail-info h1 { font-size: 32px; margin-bottom: 12px; }
.detail-desc { color: #666; margin-bottom: 24px; font-size: 16px; }
.detail-price { font-size: 36px; font-weight: 700; color: #667eea; margin-bottom: 24px; }
.cat-badge { display: inline-block; padding: 4px 12px; background: #667eea15; color: #667eea; border-radius: 12px; font-size: 12px; margin-bottom: 8px; }

/* Cart */
.cart-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }
.cart-item { background: white; border-radius: 12px; padding: 16px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.04); }
.qty-control { display: flex; align-items: center; gap: 12px; }
.qty-control button { width: 32px; height: 32px; border: 1px solid #ddd; background: white; border-radius: 6px; cursor: pointer; }
.btn-delete { color: #e74c3c; background: #ffeaea; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; }
.cart-summary { background: white; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); position: sticky; top: 24px; }
.cart-summary h3 { margin-bottom: 16px; }
.cart-summary strong { font-size: 24px; color: #667eea; }
.empty { text-align: center; padding: 60px; color: #999; }

/* Login */
.login-page { display: flex; justify-content: center; align-items: center; min-height: 60vh; }
.login-card { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 16px rgba(0,0,0,0.08); width: 100%; max-width: 400px; }
.login-card h1 { margin-bottom: 24px; text-align: center; }
.login-card input { width: 100%; padding: 12px; margin-bottom: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 15px; }
.alert-error { background: #ffeaea; color: #e74c3c; padding: 12px; border-radius: 8px; margin-bottom: 16px; }
.btn-primary { background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500; }
.btn-lg { width: 100%; padding: 14px; font-size: 16px; }

@media (max-width: 768px) {
    .detail-layout { grid-template-columns: 1fr; }
    .cart-layout { grid-template-columns: 1fr; }
    .shop-header { padding: 16px; }
    .nav { gap: 12px; font-size: 13px; }
}
`;

if (typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.textContent = estilos;
    document.head.appendChild(style);
}

export default App;
