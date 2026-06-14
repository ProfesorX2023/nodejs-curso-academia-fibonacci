// Algoritmo 5: Formulario de Login Completo con React
// Descripcion: Formulario de login con validacion, estado y redireccion

import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../api/axios';

function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const [form, setForm] = useState({ email: '', password: '' });
    const [errores, setErrores] = useState({});
    const [estado, setEstado] = useState('idle'); // idle, enviando, exito, error
    const [mensajeError, setMensajeError] = useState('');

    // Obtener la pagina a la que intentaba ir
    const from = location.state?.from?.pathname || '/dashboard';

    const validar = () => {
        const nuevosErrores = {};
        if (!form.email) nuevosErrores.email = 'El email es requerido';
        else if (!/^\S+@\S+\.\S+$/.test(form.email)) nuevosErrores.email = 'Email invalido';

        if (!form.password) nuevosErrores.password = 'La contrasena es requerida';
        else if (form.password.length < 6) nuevosErrores.password = 'Minimo 6 caracteres';

        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validar()) return;

        setEstado('enviando');
        setMensajeError('');

        try {
            const { data } = await authAPI.login(form.email, form.password);

            // Guardar en contexto
            login(data.usuario);

            setEstado('exito');

            // Redirigir
            setTimeout(() => {
                navigate(from, { replace: true });
            }, 500);

        } catch (err) {
            setEstado('error');
            setMensajeError(
                err.response?.status === 401 
                    ? 'Email o contrasena incorrectos' 
                    : 'Error al iniciar sesion. Intenta de nuevo.'
            );
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        // Limpiar error al escribir
        if (errores[name]) {
            setErrores(prev => ({ ...prev, [name]: null }));
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>Iniciar Sesion</h1>
                <p className="subtitle">Academia Fibonacci</p>

                {mensajeError && (
                    <div className="alerta-error">
                        {mensajeError}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="tu@email.com"
                            className={errores.email ? 'error' : ''}
                            disabled={estado === 'enviando'}
                            autoComplete="email"
                        />
                        {errores.email && <span className="error-msg">{errores.email}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Contrasena</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Tu contrasena"
                            className={errores.password ? 'error' : ''}
                            disabled={estado === 'enviando'}
                            autoComplete="current-password"
                        />
                        {errores.password && <span className="error-msg">{errores.password}</span>}
                    </div>

                    <button 
                        type="submit" 
                        className="btn-login"
                        disabled={estado === 'enviando'}
                    >
                        {estado === 'enviando' ? (
                            <>
                                <span className="spinner"></span>
                                Iniciando sesion...
                            </>
                        ) : 'Iniciar Sesion'}
                    </button>
                </form>

                <p className="registro-link">
                    No tienes cuenta? <Link to="/registro">Registrate</Link>
                </p>
            </div>
        </div>
    );
}

// Registro
function RegistroPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ nombre: '', email: '', password: '', confirmar: '' });
    const [errores, setErrores] = useState({});
    const [estado, setEstado] = useState('idle');

    const handleSubmit = async (e) => {
        e.preventDefault();

        const nuevosErrores = {};
        if (!form.nombre || form.nombre.length < 3) nuevosErrores.nombre = 'Minimo 3 caracteres';
        if (!form.email) nuevosErrores.email = 'Email requerido';
        if (form.password.length < 6) nuevosErrores.password = 'Minimo 6 caracteres';
        if (form.password !== form.confirmar) nuevosErrores.confirmar = 'Las contrasenas no coinciden';

        setErrores(nuevosErrores);
        if (Object.keys(nuevosErrores).length > 0) return;

        setEstado('enviando');
        try {
            await authAPI.register({ nombre: form.nombre, email: form.email, password: form.password });
            setEstado('exito');
            setTimeout(() => navigate('/login'), 1000);
        } catch (err) {
            setEstado('error');
            setErrores({ general: err.response?.data?.mensaje || 'Error al registrarse' });
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>Crear Cuenta</h1>
                {errores.general && <div className="alerta-error">{errores.general}</div>}
                <form onSubmit={handleSubmit}>
                    <input name="nombre" placeholder="Nombre" onChange={e => setForm(f => ({...f, nombre: e.target.value}))} />
                    {errores.nombre && <span>{errores.nombre}</span>}

                    <input name="email" type="email" placeholder="Email" onChange={e => setForm(f => ({...f, email: e.target.value}))} />
                    {errores.email && <span>{errores.email}</span>}

                    <input name="password" type="password" placeholder="Contrasena" onChange={e => setForm(f => ({...f, password: e.target.value}))} />
                    {errores.password && <span>{errores.password}</span>}

                    <input name="confirmar" type="password" placeholder="Confirmar contrasena" onChange={e => setForm(f => ({...f, confirmar: e.target.value}))} />
                    {errores.confirmar && <span>{errores.confirmar}</span>}

                    <button type="submit" disabled={estado === 'enviando'}>
                        {estado === 'enviando' ? 'Creando cuenta...' : 'Registrarse'}
                    </button>
                </form>
                <p>Ya tienes cuenta? <Link to="/login">Inicia sesion</Link></p>
            </div>
        </div>
    );
}

export { LoginPage, RegistroPage };
