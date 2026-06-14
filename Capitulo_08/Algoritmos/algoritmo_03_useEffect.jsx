// Algoritmo 3: Efectos y Ciclo de Vida con useEffect
// Descripcion: Uso de useEffect para diferentes escenarios

import React, { useState, useEffect } from 'react';

// ===== FETCH DE DATOS =====
function ListaUsuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelado = false;

        async function cargar() {
            try {
                setCargando(true);
                const res = await fetch('http://localhost:3000/api/usuarios');
                if (!res.ok) throw new Error('Error al cargar');
                const data = await res.json();

                if (!cancelado) {
                    setUsuarios(data.usuarios || data);
                    setError(null);
                }
            } catch (err) {
                if (!cancelado) setError(err.message);
            } finally {
                if (!cancelado) setCargando(false);
            }
        }

        cargar();

        // Cleanup: evitar actualizar si el componente se desmonta
        return () => { cancelado = true; };
    }, []); // [] = solo al montar

    if (cargando) return <div className="loading">Cargando usuarios...</div>;
    if (error) return <div className="error">Error: {error}</div>;

    return (
        <ul>
            {usuarios.map(u => <li key={u.id}>{u.nombre} - {u.email}</li>)}
        </ul>
    );
}

// ===== CONTADOR CON LOCALSTORAGE =====
function ContadorPersistente() {
    const [cuenta, setCuenta] = useState(() => {
        // Leer valor inicial de localStorage
        const guardado = localStorage.getItem('contador');
        return guardado ? parseInt(guardado) : 0;
    });

    // Guardar en localStorage cada vez que cambia
    useEffect(() => {
        localStorage.setItem('contador', cuenta.toString());
        // Actualizar el titulo de la pagina
        document.title = `Contador: ${cuenta}`;
    }, [cuenta]);

    return (
        <div>
            <p>Cuenta: {cuenta}</p>
            <button onClick={() => setCuenta(c => c + 1)}>+</button>
            <button onClick={() => setCuenta(0)}>Reset</button>
        </div>
    );
}

// ===== LISTENER DE EVENTO =====
function MedidorVentana() {
    const [dimensiones, setDimensiones] = useState({
        ancho: window.innerWidth,
        alto: window.innerHeight
    });

    useEffect(() => {
        function handleResize() {
            setDimensiones({
                ancho: window.innerWidth,
                alto: window.innerHeight
            });
        }

        window.addEventListener('resize', handleResize);

        // Cleanup: remover listener al desmontar
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div>
            <p>Ancho: {dimensiones.ancho}px</p>
            <p>Alto: {dimensiones.alto}px</p>
            <p>Tipo: {dimensiones.ancho < 768 ? 'Movil' : dimensiones.ancho < 1024 ? 'Tablet' : 'Escritorio'}</p>
        </div>
    );
}

// ===== TEMPORIZADOR =====
function Temporizador({ segundosIniciales = 60 }) {
    const [tiempo, setTiempo] = useState(segundosIniciales);
    const [activo, setActivo] = useState(false);

    useEffect(() => {
        if (!activo || tiempo <= 0) return;

        const intervalo = setInterval(() => {
            setTiempo(t => t - 1);
        }, 1000);

        return () => clearInterval(intervalo);
    }, [activo, tiempo]);

    useEffect(() => {
        if (tiempo === 0) {
            setActivo(false);
            alert('Tiempo terminado!');
        }
    }, [tiempo]);

    const minutos = Math.floor(tiempo / 60);
    const segundos = tiempo % 60;

    return (
        <div>
            <h2>{minutos}:{segundos.toString().padStart(2, '0')}</h2>
            <button onClick={() => setActivo(!activo)}>
                {activo ? 'Pausar' : 'Iniciar'}
            </button>
            <button onClick={() => { setActivo(false); setTiempo(segundosIniciales); }}>
                Reiniciar
            </button>
        </div>
    );
}

// ===== BUSQUEDA CON DEBOUNCE =====
function Buscador({ onBuscar }) {
    const [query, setQuery] = useState('');
    const [resultados, setResultados] = useState([]);

    useEffect(() => {
        if (query.length < 2) {
            setResultados([]);
            return;
        }

        // Debounce: esperar 300ms despues de que el usuario deje de escribir
        const timeout = setTimeout(async () => {
            try {
                const res = await fetch(`http://localhost:3000/api/productos?buscar=${query}`);
                const data = await res.json();
                setResultados(data.productos || []);
            } catch {
                setResultados([]);
            }
        }, 300);

        return () => clearTimeout(timeout);
    }, [query]);

    return (
        <div>
            <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Buscar productos..."
            />
            {resultados.length > 0 && (
                <ul className="resultados">
                    {resultados.map(r => <li key={r.id}>{r.nombre}</li>)}
                </ul>
            )}
        </div>
    );
}

export { ListaUsuarios, ContadorPersistente, MedidorVentana, Temporizador, Buscador };
