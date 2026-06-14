// Algoritmo 1: Hooks Personalizados (Custom Hooks)
// Descripcion: Hooks reutilizables para operaciones comunes

import { useState, useEffect, useCallback, useRef } from 'react';

// ===== useLocalStorage: Persistir estado en localStorage =====
export function useLocalStorage(clave, valorInicial) {
    const [valor, setValor] = useState(() => {
        try {
            const item = window.localStorage.getItem(clave);
            return item ? JSON.parse(item) : valorInicial;
        } catch {
            return valorInicial;
        }
    });

    const setValorGuardado = (nuevoValor) => {
        try {
            const valorAGuardar = nuevoValor instanceof Function ? nuevoValor(valor) : nuevoValor;
            setValor(valorAGuardar);
            window.localStorage.setItem(clave, JSON.stringify(valorAGuardar));
        } catch (error) {
            console.error(`Error guardando ${clave}:`, error);
        }
    };

    const eliminarValor = () => {
        window.localStorage.removeItem(clave);
        setValor(valorInicial);
    };

    return [valor, setValorGuardado, eliminarValor];
}

// ===== useFetch: Obtener datos de API =====
export function useFetch(url, opciones = {}) {
    const [estado, setEstado] = useState({
        data: null,
        cargando: true,
        error: null
    });

    useEffect(() => {
        let cancelado = false;

        async function fetchData() {
            try {
                setEstado(prev => ({ ...prev, cargando: true }));

                const res = await fetch(url, opciones);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);

                const data = await res.json();

                if (!cancelado) {
                    setEstado({ data, cargando: false, error: null });
                }
            } catch (error) {
                if (!cancelado) {
                    setEstado({ data: null, cargando: false, error: error.message });
                }
            }
        }

        if (url) fetchData();

        return () => { cancelado = true; };
    }, [url]);

    return estado;
}

// ===== useForm: Manejo de formularios =====
export function useForm(valoresIniciales = {}, validar = () => ({})) {
    const [valores, setValores] = useState(valoresIniciales);
    const [errores, setErrores] = useState({});
    const [tocado, setTocado] = useState({});

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setValores(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTocado(prev => ({ ...prev, [name]: true }));
        const erroresActuales = validar(valores);
        setErrores(erroresActuales);
    };

    const reset = () => {
        setValores(valoresIniciales);
        setErrores({});
        setTocado({});
    };

    const esValido = () => Object.keys(validar(valores)).length === 0;

    return {
        valores,
        errores,
        tocado,
        handleChange,
        handleBlur,
        setValores,
        reset,
        esValido
    };
}

// ===== useDebounce: Retrasar actualizaciones =====
export function useDebounce(valor, delay = 300) {
    const [valorDebounced, setValorDebounced] = useState(valor);

    useEffect(() => {
        const timer = setTimeout(() => setValorDebounced(valor), delay);
        return () => clearTimeout(timer);
    }, [valor, delay]);

    return valorDebounced;
}

// ===== useToggle: Alternar booleano =====
export function useToggle(valorInicial = false) {
    const [valor, setValor] = useState(valorInicial);
    const toggle = useCallback(() => setValor(v => !v), []);
    const setTrue = useCallback(() => setValor(true), []);
    const setFalse = useCallback(() => setValor(false), []);
    return [valor, toggle, setTrue, setFalse];
}

// ===== useOnClickOutside: Detectar click fuera =====
export function useOnClickOutside(ref, handler) {
    useEffect(() => {
        const listener = (event) => {
            if (!ref.current || ref.current.contains(event.target)) return;
            handler(event);
        };
        document.addEventListener('mousedown', listener);
        return () => document.removeEventListener('mousedown', listener);
    }, [ref, handler]);
}

// ===== usePrevious: Valor anterior =====
export function usePrevious(valor) {
    const ref = useRef();
    useEffect(() => { ref.current = valor; });
    return ref.current;
}

// ===== EJEMPLOS DE USO =====

// useLocalStorage
function EjemploLocalStorage() {
    const [tema, setTema] = useLocalStorage('tema', 'claro');
    return (
        <div>
            <p>Tema actual: {tema}</p>
            <button onClick={() => setTema(tema === 'claro' ? 'oscuro' : 'claro')}>
                Cambiar tema
            </button>
        </div>
    );
}

// useFetch
function EjemploFetch() {
    const { data, cargando, error } = useFetch('http://localhost:3000/api/productos');
    if (cargando) return <p>Cargando...</p>;
    if (error) return <p>Error: {error}</p>;
    return <ul>{data?.productos?.map(p => <li key={p.id}>{p.nombre}</li>)}</ul>;
}

// useForm
function EjemploForm() {
    const validar = (valores) => {
        const errores = {};
        if (!valores.email) errores.email = 'Requerido';
        if (!valores.password) errores.password = 'Requerido';
        return errores;
    };

    const { valores, errores, handleChange, handleBlur, reset } = useForm(
        { email: '', password: '' },
        validar
    );

    return (
        <form onSubmit={e => { e.preventDefault(); console.log(valores); reset(); }}>
            <input name="email" value={valores.email} onChange={handleChange} onBlur={handleBlur} />
            {errores.email && <span>{errores.email}</span>}
            <input name="password" type="password" value={valores.password} onChange={handleChange} onBlur={handleBlur} />
            {errores.password && <span>{errores.password}</span>}
            <button type="submit">Enviar</button>
        </form>
    );
}

export { EjemploLocalStorage, EjemploFetch, EjemploForm };
