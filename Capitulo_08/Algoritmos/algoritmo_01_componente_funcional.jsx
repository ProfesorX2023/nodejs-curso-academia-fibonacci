// Algoritmo 1: Componente Funcional con Props
// Descripcion: Componentes basicos de React con propiedades

import React from 'react';

// ===== COMPONENTE: Saludo =====
function Saludo({ nombre, mensaje = "Bienvenido", tipo = "usuario" }) {
    return (
        <div className={`saludo saludo-${tipo}`}>
            <h2>{mensaje}, {nombre}!</h2>
            <p>Tipo de cuenta: {tipo}</p>
        </div>
    );
}

// ===== COMPONENTE: Tarjeta de Producto =====
function ProductoCard({ id, nombre, precio, imagen, categoria, enStock = true, onAgregar }) {
    return (
        <div className="producto-card">
            <img src={imagen || '/placeholder.jpg'} alt={nombre} className="producto-img" />
            <div className="producto-info">
                <span className="categoria-badge">{categoria}</span>
                <h3>{nombre}</h3>
                <p className="precio">${precio.toFixed(2)}</p>
                <span className={enStock ? "en-stock" : "sin-stock"}>
                    {enStock ? "Disponible" : "Agotado"}
                </span>
            </div>
            <button 
                onClick={() => onAgregar(id)} 
                disabled={!enStock}
                className="btn-agregar"
            >
                {enStock ? "Agregar al carrito" : "No disponible"}
            </button>
        </div>
    );
}

// ===== COMPONENTE: Lista =====
function ListaProductos({ productos, titulo = "Productos" }) {
    if (productos.length === 0) {
        return <p className="vacio">No hay {titulo.toLowerCase()} disponibles</p>;
    }

    return (
        <section className="lista-section">
            <h2>{titulo} ({productos.length})</h2>
            <div className="grid-productos">
                {productos.map(producto => (
                    <ProductoCard 
                        key={producto.id} 
                        {...producto} 
                        onAgregar={(id) => console.log('Agregado:', id)}
                    />
                ))}
            </div>
        </section>
    );
}

// ===== COMPONENTE: Layout =====
function Layout({ children, titulo, usuario }) {
    return (
        <div className="app-container">
            <header className="app-header">
                <h1>{titulo}</h1>
                {usuario && <Saludo nombre={usuario.nombre} tipo={usuario.rol} />}
            </header>
            <main className="app-main">
                {children}
            </main>
            <footer className="app-footer">
                <p>Academia Fibonacci - Curso Node.js Fullstack</p>
            </footer>
        </div>
    );
}

// ===== USO =====
function App() {
    const productos = [
        { id: 1, nombre: "Laptop Gamer", precio: 25000, categoria: "Tecnologia", enStock: true },
        { id: 2, nombre: "Mouse Inalambrico", precio: 450, categoria: "Tecnologia", enStock: false },
        { id: 3, nombre: "Silla Gamer", precio: 3500, categoria: "Muebles", enStock: true }
    ];

    return (
        <Layout titulo="Mi Tienda" usuario={{ nombre: "Carlos", rol: "admin" }}>
            <ListaProductos productos={productos} />
        </Layout>
    );
}

export default App;
