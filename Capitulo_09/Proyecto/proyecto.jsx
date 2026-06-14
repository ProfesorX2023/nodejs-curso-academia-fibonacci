// Proyecto Capitulo 9: Dashboard Admin con Autenticacion
// Nombre: AdminDashboard
// Descripcion: Panel de administracion completo con auth, rutas y API

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';

// ===================== CONTEXT: AUTH =====================
const AuthContext = createContext(null);

function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('usuario');
        if (token && userData) {
            setUsuario(JSON.parse(userData));
        }
        setCargando(false);
    }, []);

    const login = useCallback((userData) => {
        setUsuario(userData);
        localStorage.setItem('usuario', JSON.stringify(userData));
        localStorage.setItem('token', userData.token);
    }, []);

    const logout = useCallback(() => {
        setUsuario(null);
        localStorage.removeItem('usuario');
        localStorage.removeItem('token');
    }, []);

    if (cargando) return <div className="loading">Cargando...</div>;

    return (
        <AuthContext.Provider value={{ usuario, estaAutenticado: !!usuario, esAdmin: usuario?.rol === 'admin', login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

const useAuth = () => useContext(AuthContext);

// ===================== API =====================
const api = axios.create({ baseURL: 'http://localhost:3000/api' });
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// ===================== COMPONENTES =====================

function Sidebar() {
    const { usuario, esAdmin, logout } = useAuth();
    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h2>AdminPro</h2>
                <span className="badge">{usuario?.rol}</span>
            </div>
            <nav className="sidebar-nav">
                <NavLink to="/" end className={({isActive}) => isActive ? 'activo' : ''}>
                    Dashboard
                </NavLink>
                <NavLink to="/productos" className={({isActive}) => isActive ? 'activo' : ''}>
                    Productos
                </NavLink>
                <NavLink to="/pedidos" className={({isActive}) => isActive ? 'activo' : ''}>
                    Pedidos
                </NavLink>
                {esAdmin && (
                    <NavLink to="/usuarios" className={({isActive}) => isActive ? 'activo' : ''}>
                        Usuarios
                    </NavLink>
                )}
                <NavLink to="/perfil" className={({isActive}) => isActive ? 'activo' : ''}>
                    Mi Perfil
                </NavLink>
            </nav>
            <div className="sidebar-footer">
                <p>{usuario?.nombre}</p>
                <button onClick={logout} className="btn-logout">Cerrar Sesion</button>
            </div>
        </aside>
    );
}

// Guardias
function RequireAuth({ children, adminOnly = false }) {
    const { estaAutenticado, esAdmin } = useAuth();
    const location = useLocation();
    if (!estaAutenticado) return <Navigate to="/login" state={{ from: location }} replace />;
    if (adminOnly && !esAdmin) return <Navigate to="/" replace />;
    return children;
}

function SoloInvitados({ children }) {
    const { estaAutenticado } = useAuth();
    if (estaAutenticado) return <Navigate to="/" replace />;
    return children;
}

// Paginas
function DashboardPage() {
    const stats = [
        { titulo: 'Ventas Hoy', valor: '$12,450', cambio: '+12%' },
        { titulo: 'Pedidos', valor: '48', cambio: '+5%' },
        { titulo: 'Productos', valor: '156', cambio: '0%' },
        { titulo: 'Usuarios', valor: '1,240', cambio: '+8%' }
    ];

    return (
        <div>
            <h1>Dashboard</h1>
            <div className="stats-grid">
                {stats.map((s, i) => (
                    <div key={i} className="stat-card">
                        <p className="stat-titulo">{s.titulo}</p>
                        <p className="stat-valor">{s.valor}</p>
                        <span className={`stat-cambio ${s.cambio.startsWith('+') ? 'positivo' : 'negativo'}`}>
                            {s.cambio}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ProductosPage() {
    const [productos, setProductos] = useState([]);
    const [form, setForm] = useState({ nombre: '', precio: '', categoria: '' });

    useEffect(() => {
        api.get('/productos').then(r => setProductos(r.data.productos || [])).catch(() => {
            // Datos demo
            setProductos([
                { id: 1, nombre: 'Laptop', precio: 15000, categoria: 'Tecnologia' },
                { id: 2, nombre: 'Mouse', precio: 350, categoria: 'Tecnologia' },
                { id: 3, nombre: 'Silla', precio: 2500, categoria: 'Muebles' }
            ]);
        });
    }, []);

    const crear = async (e) => {
        e.preventDefault();
        const nuevo = { id: Date.now(), ...form, precio: parseFloat(form.precio) };
        setProductos([...productos, nuevo]);
        setForm({ nombre: '', precio: '', categoria: '' });
    };

    const eliminar = (id) => setProductos(productos.filter(p => p.id !== id));

    return (
        <div>
            <h1>Productos</h1>
            <form onSubmit={crear} className="form-inline">
                <input placeholder="Nombre" value={form.nombre} onChange={e => setForm(f => ({...f, nombre: e.target.value}))} required />
                <input type="number" placeholder="Precio" value={form.precio} onChange={e => setForm(f => ({...f, precio: e.target.value}))} required />
                <input placeholder="Categoria" value={form.categoria} onChange={e => setForm(f => ({...f, categoria: e.target.value}))} required />
                <button type="submit">Agregar</button>
            </form>
            <table className="data-table">
                <thead><tr><th>Nombre</th><th>Precio</th><th>Categoria</th><th></th></tr></thead>
                <tbody>
                    {productos.map(p => (
                        <tr key={p.id}>
                            <td>{p.nombre}</td><td>${p.precio}</td><td>{p.categoria}</td>
                            <td><button onClick={() => eliminar(p.id)} className="btn-delete">Eliminar</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function PedidosPage() {
    return <div><h1>Pedidos</h1><p>Gestion de pedidos</p></div>;
}

function UsuariosPage() {
    const usuarios = [
        { id: 1, nombre: 'Admin', email: 'admin@test.com', rol: 'admin' },
        { id: 2, nombre: 'Usuario 1', email: 'user1@test.com', rol: 'usuario' },
        { id: 3, nombre: 'Usuario 2', email: 'user2@test.com', rol: 'usuario' }
    ];
    return (
        <div>
            <h1>Usuarios</h1>
            <table className="data-table">
                <thead><tr><th>Nombre</th><th>Email</th><th>Rol</th></tr></thead>
                <tbody>{usuarios.map(u => <tr key={u.id}><td>{u.nombre}</td><td>{u.email}</td><td><span className={`rol-${u.rol}`}>{u.rol}</span></td></tr>)}</tbody>
            </table>
        </div>
    );
}

function PerfilPage() {
    const { usuario } = useAuth();
    return (
        <div>
            <h1>Mi Perfil</h1>
            <div className="perfil-card">
                <h3>{usuario?.nombre}</h3>
                <p>Email: {usuario?.email}</p>
                <p>Rol: {usuario?.rol}</p>
            </div>
        </div>
    );
}

function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (form.email && form.password) {
            login({ nombre: form.email.split('@')[0], email: form.email, rol: form.email.includes('admin') ? 'admin' : 'usuario', token: 'demo-token' });
            navigate('/');
        } else {
            setError('Completa todos los campos');
        }
    };

    return (
        <div className="login-full">
            <div className="login-card">
                <h1>AdminPro</h1>
                {error && <div className="alerta-error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <input type="email" placeholder="Email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} />
                    <input type="password" placeholder="Password" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} />
                    <button type="submit">Ingresar</button>
                </form>
                <p className="hint">Usa un email con "admin" para rol admin</p>
            </div>
        </div>
    );
}

// ===================== APP =====================
import { useNavigate } from 'react-router-dom';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

function AppRoutes() {
    const { estaAutenticado } = useAuth();

    return (
        <div className="app">
            {estaAutenticado && <Sidebar />}
            <main className="main-content">
                <Routes>
                    <Route path="/login" element={<SoloInvitados><LoginPage /></SoloInvitados>} />
                    <Route path="/" element={<RequireAuth><DashboardPage /></RequireAuth>} />
                    <Route path="/productos" element={<RequireAuth><ProductosPage /></RequireAuth>} />
                    <Route path="/pedidos" element={<RequireAuth><PedidosPage /></RequireAuth>} />
                    <Route path="/usuarios" element={<RequireAuth adminOnly><UsuariosPage /></RequireAuth>} />
                    <Route path="/perfil" element={<RequireAuth><PerfilPage /></RequireAuth>} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
