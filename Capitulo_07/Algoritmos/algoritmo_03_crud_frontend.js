// Algoritmo 3: CRUD Completo en el Frontend
// Descripcion: Aplicacion completa de gestion de tareas con HTML+CSS+JS
// Guardar como: crud-app.js

const API_URL = 'http://localhost:3000/api';
let tareas = [];
let tareaEditando = null;

// ===== CRUD OPERACIONES =====

async function cargarTareas() {
    mostrarCargando(true);
    try {
        const res = await fetch(`${API_URL}/tareas`);
        const data = await res.json();
        tareas = data.data || [];
        renderizarTareas();
    } catch (err) {
        console.error('Error:', err);
        // Usar datos locales si la API no responde
        tareas = JSON.parse(localStorage.getItem('tareas') || '[]');
        renderizarTareas();
    } finally {
        mostrarCargando(false);
    }
}

async function guardarTarea(tarea) {
    const url = tareaEditando ? `${API_URL}/tareas/${tareaEditando}` : `${API_URL}/tareas`;
    const method = tareaEditando ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tarea)
        });
        return await res.json();
    } catch (err) {
        // Fallback localStorage
        if (tareaEditando) {
            const idx = tareas.findIndex(t => t.id === tareaEditando);
            tareas[idx] = { ...tareas[idx], ...tarea };
        } else {
            tareas.push({ id: Date.now(), ...tarea, completada: false });
        }
        localStorage.setItem('tareas', JSON.stringify(tareas));
        return { ok: true };
    }
}

async function toggleCompletada(id) {
    const tarea = tareas.find(t => t.id === id);
    if (!tarea) return;

    try {
        await fetch(`${API_URL}/tareas/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completada: !tarea.completada })
        });
    } catch (err) {
        tarea.completada = !tarea.completada;
        localStorage.setItem('tareas', JSON.stringify(tareas));
    }
    renderizarTareas();
}

async function borrarTarea(id) {
    if (!confirm('Eliminar esta tarea?')) return;

    try {
        await fetch(`${API_URL}/tareas/${id}`, { method: 'DELETE' });
    } catch (err) {
        tareas = tareas.filter(t => t.id !== id);
        localStorage.setItem('tareas', JSON.stringify(tareas));
    }
    renderizarTareas();
}

// ===== RENDERIZADO =====

function renderizarTareas(filtro = 'todas') {
    const contenedor = document.getElementById('lista-tareas');
    const contador = document.getElementById('contador');

    let filtradas = tareas;
    if (filtro === 'activas') filtradas = tareas.filter(t => !t.completada);
    if (filtro === 'completadas') filtradas = tareas.filter(t => t.completada);

    contador.textContent = `${tareas.filter(t => !t.completada).length} pendientes`;

    if (filtradas.length === 0) {
        contenedor.innerHTML = '<p class="vacio">No hay tareas</p>';
        return;
    }

    contenedor.innerHTML = filtradas.map(t => `
        <div class="tarea ${t.completada ? 'completada' : ''}" data-id="${t.id}">
            <input type="checkbox" ${t.completada ? 'checked' : ''} onchange="toggleCompletada(${t.id})">
            <div class="tarea-contenido">
                <span class="titulo">${t.titulo}</span>
                ${t.descripcion ? `<span class="descripcion">${t.descripcion}</span>` : ''}
            </div>
            <div class="acciones">
                <button onclick="editarTarea(${t.id})" class="btn-editar">Editar</button>
                <button onclick="borrarTarea(${t.id})" class="btn-borrar">Borrar</button>
            </div>
        </div>
    `).join('');
}

function editarTarea(id) {
    const tarea = tareas.find(t => t.id === id);
    if (!tarea) return;

    document.getElementById('titulo').value = tarea.titulo;
    document.getElementById('descripcion').value = tarea.descripcion || '';
    document.getElementById('btnGuardar').textContent = 'Actualizar';
    tareaEditando = id;
}

function resetForm() {
    document.getElementById('formTarea').reset();
    document.getElementById('btnGuardar').textContent = 'Agregar';
    tareaEditando = null;
}

function mostrarCargando(mostrar) {
    const el = document.getElementById('cargando');
    if (el) el.style.display = mostrar ? 'block' : 'none';
}

// ===== EVENT LISTENERS =====

document.addEventListener('DOMContentLoaded', () => {
    cargarTareas();

    document.getElementById('formTarea').addEventListener('submit', async (e) => {
        e.preventDefault();
        const titulo = document.getElementById('titulo').value.trim();
        const descripcion = document.getElementById('descripcion').value.trim();

        if (!titulo) return alert('El titulo es obligatorio');

        await guardarTarea({ titulo, descripcion });
        resetForm();
        await cargarTareas();
    });

    // Filtros
    document.querySelectorAll('.filtro').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filtro').forEach(b => b.classList.remove('activo'));
            btn.classList.add('activo');
            renderizarTareas(btn.dataset.filtro);
        });
    });
});
