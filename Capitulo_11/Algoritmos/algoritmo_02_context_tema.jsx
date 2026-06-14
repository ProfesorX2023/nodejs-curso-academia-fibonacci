// Algoritmo 2: Context API para Tema y UI Global
// Descripcion: Sistema de tema oscuro y estado UI global

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

// ===== CONTEXTOS =====
const TemaContext = createContext(null);
const UIContext = createContext(null);

// ===== PROVIDER: TEMA =====
export function TemaProvider({ children }) {
    const [tema, setTema] = useState(() => {
        // Detectar preferencia del sistema
        if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'oscuro';
        return localStorage.getItem('tema') || 'claro';
    });

    useEffect(() => {
        document.documentElement.setAttribute('data-tema', tema);
        localStorage.setItem('tema', tema);
    }, [tema]);

    const toggleTema = useCallback(() => {
        setTema(t => t === 'claro' ? 'oscuro' : 'claro');
    }, []);

    const valores = {
        tema,
        esOscuro: tema === 'oscuro',
        toggleTema,
        setTema
    };

    return (
        <TemaContext.Provider value={valores}>
            {children}
        </TemaContext.Provider>
    );
}

export const useTema = () => useContext(TemaContext);

// ===== PROVIDER: UI =====
export function UIProvider({ children }) {
    const [notificacion, setNotificacion] = useState(null);
    const [modal, setModal] = useState(null);
    const [sidebarAbierto, setSidebarAbierto] = useState(true);
    const [cargando, setCargando] = useState(false);

    const mostrarNotificacion = useCallback((mensaje, tipo = 'info', duracion = 3000) => {
        setNotificacion({ mensaje, tipo });
        setTimeout(() => setNotificacion(null), duracion);
    }, []);

    const abrirModal = useCallback((contenido) => {
        setModal(contenido);
    }, []);

    const cerrarModal = useCallback(() => {
        setModal(null);
    }, []);

    const toggleSidebar = useCallback(() => {
        setSidebarAbierto(v => !v);
    }, []);

    return (
        <UIContext.Provider value={{
            notificacion, mostrarNotificacion,
            modal, abrirModal, cerrarModal,
            sidebarAbierto, toggleSidebar,
            cargando, setCargando
        }}>
            {children}
        </UIContext.Provider>
    );
}

export const useUI = () => useContext(UIContext);

// ===== COMPONENTES =====

function BotonTema() {
    const { tema, toggleTema } = useTema();
    return (
        <button onClick={toggleTema} className="btn-tema">
            {tema === 'claro' ? 'Modo Oscuro' : 'Modo Claro'}
        </button>
    );
}

function Notificacion() {
    const { notificacion } = useUI();
    if (!notificacion) return null;

    return (
        <div className={`notificacion notificacion-${notificacion.tipo}`}>
            {notificacion.mensaje}
        </div>
    );
}

function Modal() {
    const { modal, cerrarModal } = useUI();
    if (!modal) return null;

    return (
        <div className="modal-overlay" onClick={cerrarModal}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <button className="modal-cerrar" onClick={cerrarModal}>&times;</button>
                {modal}
            </div>
        </div>
    );
}

function AppConTema() {
    const { mostrarNotificacion, abrirModal } = useUI();

    return (
        <div>
            <BotonTema />
            <button onClick={() => mostrarNotificacion('Operacion exitosa!', 'exito')}>
                Mostrar notificacion
            </button>
            <button onClick={() => abrirModal(<div><h2>Modal</h2><p>Contenido del modal</p></div>)}>
                Abrir modal
            </button>
            <Notificacion />
            <Modal />
        </div>
    );
}

// CSS para temas
const cssTemas = `
[data-tema="oscuro"] {
    --bg: #1a1a2e;
    --text: #eaeaea;
    --card: #16213e;
    --border: #0f3460;
}
[data-tema="claro"] {
    --bg: #ffffff;
    --text: #333333;
    --card: #f8f9fa;
    --border: #e0e0e0;
}
body {
    background: var(--bg);
    color: var(--text);
    transition: all 0.3s;
}
`;

export { BotonTema, Notificacion, Modal, AppConTema };
