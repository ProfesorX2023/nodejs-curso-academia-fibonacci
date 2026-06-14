// Algoritmo 2: Manejo de Estado con useState
// Descripcion: Diferentes patrones de useState en React

import React, { useState } from 'react';

// ===== CONTADOR =====
function Contador({ inicial = 0, min = -10, max = 10 }) {
    const [cuenta, setCuenta] = useState(inicial);

    const incrementar = () => setCuenta(c => Math.min(c + 1, max));
    const decrementar = () => setCuenta(c => Math.max(c - 1, min));
    const resetear = () => setCuenta(inicial);

    return (
        <div className="contador">
            <h3>Contador: {cuenta}</h3>
            <div className="btn-group">
                <button onClick={decrementar} disabled={cuenta <= min}>-</button>
                <button onClick={resetear}>Reset</button>
                <button onClick={incrementar} disabled={cuenta >= max}>+</button>
            </div>
            <div className="barra">
                <div 
                    className="barra-progreso" 
                    style={{ width: `${((cuenta - min) / (max - min)) * 100}%` }}
                />
            </div>
        </div>
    );
}

// ===== FORMULARIO CONTROLADO =====
function FormularioRegistro({ onSubmit }) {
    const [form, setForm] = useState({ nombre: '', email: '', password: '', acepta: false });
    const [errores, setErrores] = useState({});
    const [enviando, setEnviando] = useState(false);

    const actualizar = (campo, valor) => {
        setForm(prev => ({ ...prev, [campo]: valor }));
        // Limpiar error al escribir
        if (errores[campo]) {
            setErrores(prev => ({ ...prev, [campo]: null }));
        }
    };

    const validar = () => {
        const nuevosErrores = {};
        if (form.nombre.length < 3) nuevosErrores.nombre = 'Minimo 3 caracteres';
        if (!/^\S+@\S+\.\S+$/.test(form.email)) nuevosErrores.email = 'Email invalido';
        if (form.password.length < 6) nuevosErrores.password = 'Minimo 6 caracteres';
        if (!form.acepta) nuevosErrores.acepta = 'Debes aceptar los terminos';
        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validar()) return;

        setEnviando(true);
        await onSubmit?.(form);
        setEnviando(false);
        setForm({ nombre: '', email: '', password: '', acepta: false });
    };

    return (
        <form onSubmit={handleSubmit} className="form-registro">
            <div className="form-group">
                <input
                    value={form.nombre}
                    onChange={e => actualizar('nombre', e.target.value)}
                    placeholder="Nombre"
                    className={errores.nombre ? 'error' : ''}
                />
                {errores.nombre && <span className="error-msg">{errores.nombre}</span>}
            </div>

            <div className="form-group">
                <input
                    type="email"
                    value={form.email}
                    onChange={e => actualizar('email', e.target.value)}
                    placeholder="Email"
                    className={errores.email ? 'error' : ''}
                />
                {errores.email && <span className="error-msg">{errores.email}</span>}
            </div>

            <div className="form-group">
                <input
                    type="password"
                    value={form.password}
                    onChange={e => actualizar('password', e.target.value)}
                    placeholder="Password"
                    className={errores.password ? 'error' : ''}
                />
                {errores.password && <span className="error-msg">{errores.password}</span>}
            </div>

            <label className="checkbox">
                <input
                    type="checkbox"
                    checked={form.acepta}
                    onChange={e => actualizar('acepta', e.target.checked)}
                />
                Acepto los terminos y condiciones
            </label>
            {errores.acepta && <span className="error-msg">{errores.acepta}</span>}

            <button type="submit" disabled={enviando}>
                {enviando ? 'Enviando...' : 'Registrarse'}
            </button>
        </form>
    );
}

// ===== LISTA CON SELECCION MULTIPLE =====
function ListaSeleccion({ items }) {
    const [seleccionados, setSeleccionados] = useState(new Set());

    const toggle = (id) => {
        setSeleccionados(prev => {
            const nuevo = new Set(prev);
            nuevo.has(id) ? nuevo.delete(id) : nuevo.add(id);
            return nuevo;
        });
    };

    const seleccionarTodos = () => {
        setSeleccionados(new Set(items.map(i => i.id)));
    };

    const deseleccionarTodos = () => {
        setSeleccionados(new Set());
    };

    return (
        <div>
            <div className="acciones-masivas">
                <button onClick={seleccionarTodos}>Seleccionar todos</button>
                <button onClick={deseleccionarTodos}>Deseleccionar</button>
                <span>{seleccionados.size} seleccionados</span>
            </div>
            {items.map(item => (
                <div 
                    key={item.id}
                    onClick={() => toggle(item.id)}
                    className={`item ${seleccionados.has(item.id) ? 'seleccionado' : ''}`}
                >
                    <input 
                        type="checkbox" 
                        checked={seleccionados.has(item.id)}
                        onChange={() => {}}
                    />
                    {item.nombre}
                </div>
            ))}
        </div>
    );
}

// ===== TOGGLE / MOSTRAR-OCULTAR =====
function Acordeon({ items }) {
    const [abiertos, setAbiertos] = useState(new Set());

    const toggle = (id) => {
        setAbiertos(prev => {
            const nuevo = new Set(prev);
            nuevo.has(id) ? nuevo.delete(id) : nuevo.add(id);
            return nuevo;
        });
    };

    return (
        <div className="acordeon">
            {items.map(item => (
                <div key={item.id} className="acordeon-item">
                    <button onClick={() => toggle(item.id)} className="acordeon-titulo">
                        {item.titulo}
                        <span>{abiertos.has(item.id) ? '▼' : '▶'}</span>
                    </button>
                    {abiertos.has(item.id) && (
                        <div className="acordeon-contenido">
                            {item.contenido}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

export { Contador, FormularioRegistro, ListaSeleccion, Acordeon };
