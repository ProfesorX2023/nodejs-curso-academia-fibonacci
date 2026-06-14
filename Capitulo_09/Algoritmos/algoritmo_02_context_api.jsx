// Algoritmo 2: Context API para Estado Global
// Descripcion: Compartir estado entre componentes sin prop drilling

import React, { createContext, useContext, useState, useCallback } from 'react';

// ===== CREAR CONTEXTO =====
const AuthContext = createContext(null);

// ===== PROVIDER =====
export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        // Cargar usuario de localStorage al iniciar
        const guardado = localStorage.getItem('usuario');
        return guardado ? JSON.parse(guardado) : null;
    });

    const login = useCallback((datosUsuario) => {
        setUsuario(datosUsuario);
        localStorage.setItem('usuario', JSON.stringify(datosUsuario));
        localStorage.setItem('token', datosUsuario.token);
    }, []);

    const logout = useCallback(() => {
        setUsuario(null);
        localStorage.removeItem('usuario');
        localStorage.removeItem('token');
    }, []);

    const actualizarPerfil = useCallback((cambios) => {
        setUsuario(prev => {
            const actualizado = { ...prev, ...cambios };
            localStorage.setItem('usuario', JSON.stringify(actualizado));
            return actualizado;
        });
    }, []);

    const valor = {
        usuario,
        estaAutenticado: !!usuario,
        esAdmin: usuario?.rol === 'admin',
        login,
        logout,
        actualizarPerfil
    };

    return (
        <AuthContext.Provider value={valor}>
            {children}
        </AuthContext.Provider>
    );
}

// ===== HOOK PERSONALIZADO =====
export function useAuth() {
    const contexto = useContext(AuthContext);
    if (!contexto) {
        throw new Error('useAuth debe usarse dentro de AuthProvider');
    }
    return contexto;
}

// ===== COMPONENTES QUE USAN EL CONTEXTO =====
function PerfilUsuario() {
    const { usuario, logout, actualizarPerfil } = useAuth();

    return (
        <div>
            <h2>Hola, {usuario.nombre}</h2>
            <p>Email: {usuario.email}</p>
            <p>Rol: {usuario.rol}</p>
            <button onClick={() => actualizarPerfil({ nombre: 'Nombre Actualizado' })}>
                Actualizar nombre
            </button>
            <button onClick={logout}>Cerrar sesion</button>
        </div>
    );
}

function BotonLogin() {
    const { estaAutenticado, login, logout } = useAuth();

    if (estaAutenticado) {
        return <button onClick={logout}>Cerrar Sesion</button>;
    }

    return (
        <button onClick={() => login({ nombre: 'Demo', email: 'demo@test.com', rol: 'usuario', token: 'abc123' })}>
            Iniciar Sesion
        </button>
    );
}

function BarraNavegacion() {
    const { estaAutenticado, usuario, esAdmin } = useAuth();

    return (
        <nav>
            <Link to="/">Inicio</Link>
            {estaAutenticado && <Link to="/perfil">Mi Perfil</Link>}
            {estaAutenticado && <Link to="/pedidos">Mis Pedidos</Link>}
            {esAdmin && <Link to="/admin">Panel Admin</Link>}
            <span>{estaAutenticado ? `Hola, ${usuario.nombre}` : 'Invitado'}</span>
            <BotonLogin />
        </nav>
    );
}

// Ruta protegida
function RutaProtegida({ children, requiereAdmin = false }) {
    const { estaAutenticado, esAdmin } = useAuth();

    if (!estaAutenticado) return <Navigate to="/login" replace />;
    if (requiereAdmin && !esAdmin) return <Navigate to="/" replace />;

    return children;
}

// ===== USO =====
function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <BarraNavegacion />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/perfil" element={<RutaProtegida><PerfilUsuario /></RutaProtegida>} />
                    <Route path="/admin" element={<RutaProtegida requiereAdmin><PanelAdmin /></RutaProtegida>} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
