// Algoritmo 1: React Router - Configuracion Basica
// Descripcion: Enrutamiento entre paginas con React Router

import React from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';

// ===== COMPONENTES DE PAGINA =====
function Home() {
    return (
        <div>
            <h1>Inicio</h1>
            <p>Bienvenido a la aplicacion de Academia Fibonacci</p>
        </div>
    );
}

function Productos() {
    return (
        <div>
            <h1>Productos</h1>
            <p>Lista de productos disponibles</p>
        </div>
    );
}

function ProductoDetalle() {
    // En react-router-dom v6, useParams se importa asi
    const params = new URLSearchParams(window.location.search);
    const id = window.location.pathname.split('/').pop();

    return (
        <div>
            <h1>Detalle del Producto</h1>
            <p>ID: {id}</p>
        </div>
    );
}

function About() {
    return (
        <div>
            <h1>Acerca de</h1>
            <p>Academia Fibonacci - Curso Node.js Fullstack</p>
        </div>
    );
}

function NoEncontrado() {
    return (
        <div style={{ textAlign: 'center', padding: '50px' }}>
            <h1>404</h1>
            <p> Pagina no encontrada</p>
            <Link to="/">Volver al inicio</Link>
        </div>
    );
}

// ===== NAVEGACION =====
function Navegacion() {
    return (
        <nav style={{ padding: '16px', background: '#f0f0f0' }}>
            <NavLink 
                to="/" 
                style={({ isActive }) => ({ marginRight: 16, color: isActive ? '#667eea' : '#333' })}
                end
            >
                Inicio
            </NavLink>
            <NavLink 
                to="/productos" 
                style={({ isActive }) => ({ marginRight: 16, color: isActive ? '#667eea' : '#333' })}
            >
                Productos
            </NavLink>
            <NavLink 
                to="/acerca"
                style={({ isActive }) => ({ color: isActive ? '#667eea' : '#333' })}
            >
                Acerca de
            </NavLink>
        </nav>
    );
}

// ===== APP =====
function App() {
    return (
        <BrowserRouter>
            <Navegacion />
            <main style={{ padding: '24px' }}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/productos" element={<Productos />} />
                    <Route path="/productos/:id" element={<ProductoDetalle />} />
                    <Route path="/acerca" element={<About />} />
                    <Route path="*" element={<NoEncontrado />} />
                </Routes>
            </main>
        </BrowserRouter>
    );
}

export default App;
