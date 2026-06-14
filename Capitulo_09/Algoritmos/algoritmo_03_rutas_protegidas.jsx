// Algoritmo 3: Rutas Protegidas y Redirecciones
// Descripcion: Sistema completo de proteccion de rutas

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// ===== GUARDIAS DE RUTA =====

// Guardia: Requiere autenticacion
function RequireAuth({ children }) {
    const { estaAutenticado } = useAuth();
    const location = useLocation();

    if (!estaAutenticado) {
        // Guardar la pagina a la que intentaba ir para redirigir despues del login
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}

// Guardia: Requiere rol especifico
function RequireRole({ children, roles }) {
    const { usuario, estaAutenticado } = useAuth();
    const location = useLocation();

    if (!estaAutenticado) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (!roles.includes(usuario.rol)) {
        return <Navigate to="/no-autorizado" replace />;
    }

    return children;
}

// Guardia: Solo invitados (para login/register)
function SoloInvitados({ children }) {
    const { estaAutenticado } = useAuth();

    if (estaAutenticado) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

// ===== PAGINAS =====
function Login() {
    const location = useLocation();
    const from = location.state?.from?.pathname || '/dashboard';

    return (
        <div>
            <h1>Login</h1>
            <p>Redirigiendo a: {from}</p>
        </div>
    );
}

function Dashboard() {
    const { usuario } = useAuth();
    return (
        <div>
            <h1>Dashboard</h1>
            <p>Bienvenido, {usuario.nombre}</p>
        </div>
    );
}

function PanelAdmin() {
    return (
        <div>
            <h1>Panel de Administracion</h1>
            <p>Solo administradores</p>
        </div>
    );
}

function PanelModerador() {
    return (
        <div>
            <h1>Panel de Moderacion</h1>
        </div>
    );
}

function NoAutorizado() {
    return (
        <div>
            <h1>403 - No Autorizado</h1>
            <p>No tienes permiso para acceder a esta pagina</p>
        </div>
    );
}

// ===== CONFIGURACION DE RUTAS =====
function RouterConfig() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Publicas */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<SoloInvitados><Login /></SoloInvitados>} />
                <Route path="/no-autorizado" element={<NoAutorizado />} />

                {/* Protegidas - requieren login */}
                <Route path="/dashboard" element={
                    <RequireAuth><Dashboard /></RequireAuth>
                } />
                <Route path="/perfil" element={
                    <RequireAuth><Perfil /></RequireAuth>
                } />
                <Route path="/pedidos" element={
                    <RequireAuth><Pedidos /></RequireAuth>
                } />

                {/* Protegidas - requieren rol */}
                <Route path="/admin" element={
                    <RequireRole roles={['admin']}>
                        <PanelAdmin />
                    </RequireRole>
                } />
                <Route path="/moderacion" element={
                    <RequireRole roles={['admin', 'moderador']}>
                        <PanelModerador />
                    </RequireRole>
                } />

                {/* Redirects */}
                <Route path="/inicio" element={<Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default RouterConfig;
