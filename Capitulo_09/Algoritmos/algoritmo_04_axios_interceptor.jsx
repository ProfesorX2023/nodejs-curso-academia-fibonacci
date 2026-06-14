// Algoritmo 4: Axios con Interceptores
// Descripcion: Configuracion de axios con token automatico y manejo de errores

import axios from 'axios';

// ===== CONFIGURACION =====

const api = axios.create({
    baseURL: 'http://localhost:3000/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// ===== INTERCEPTOR DE REQUEST =====
// Agrega el token a cada peticion automaticamente
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Log de peticiones en desarrollo
        if (process.env.NODE_ENV === 'development') {
            console.log(`[API] ${config.method.toUpperCase()} ${config.url}`, config.data || '');
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ===== INTERCEPTOR DE RESPONSE =====
// Maneja errores globalmente
api.interceptors.response.use(
    (response) => {
        // Log de respuestas exitosas
        if (process.env.NODE_ENV === 'development') {
            console.log(`[API] Respuesta:`, response.data);
        }
        return response;
    },
    (error) => {
        if (error.response) {
            // El servidor respondio con un error
            const { status, data } = error.response;

            switch (status) {
                case 401:
                    // Token expirado o invalido
                    console.error('[API] Sesion expirada');
                    localStorage.removeItem('token');
                    localStorage.removeItem('usuario');
                    window.location.href = '/login?expired=true';
                    break;

                case 403:
                    console.error('[API] Acceso denegado');
                    break;

                case 404:
                    console.error('[API] Recurso no encontrado:', error.config.url);
                    break;

                case 422:
                    console.error('[API] Error de validacion:', data.errors);
                    break;

                case 500:
                    console.error('[API] Error interno del servidor');
                    break;

                default:
                    console.error(`[API] Error ${status}:`, data);
            }
        } else if (error.request) {
            // No hubo respuesta del servidor
            console.error('[API] No se pudo conectar al servidor');
        } else {
            console.error('[API] Error:', error.message);
        }

        return Promise.reject(error);
    }
);

// ===== METODOS DE API =====

export const authAPI = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    register: (datos) => api.post('/auth/register', datos),
    perfil: () => api.get('/auth/perfil'),
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
    }
};

export const productosAPI = {
    listar: (params) => api.get('/productos', { params }),
    obtener: (id) => api.get(`/productos/${id}`),
    crear: (datos) => api.post('/productos', datos),
    actualizar: (id, datos) => api.put(`/productos/${id}`, datos),
    eliminar: (id) => api.delete(`/productos/${id}`)
};

export const uploadAPI = {
    subir: (formData) => api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
};

// ===== USO EN COMPONENTES =====
import React, { useState, useEffect } from 'react';
import { productosAPI } from './api';

function ProductosAxios() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        cargarProductos();
    }, []);

    async function cargarProductos() {
        try {
            setCargando(true);
            const { data } = await productosAPI.listar({ pagina: 1, limite: 10 });
            setProductos(data.productos || []);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al cargar');
        } finally {
            setCargando(false);
        }
    }

    async function crearProducto(datos) {
        try {
            const { data } = await productosAPI.crear(datos);
            return { exito: true, producto: data };
        } catch (err) {
            return { 
                exito: false, 
                error: err.response?.data?.mensaje || 'Error al crear' 
            };
        }
    }

    if (cargando) return <p>Cargando...</p>;
    if (error) return <p>Error: {error}</p>;

    return (
        <ul>
            {productos.map(p => <li key={p.id}>{p.nombre} - ${p.precio}</li>)}
        </ul>
    );
}

export default api;
export { ProductosAxios };
