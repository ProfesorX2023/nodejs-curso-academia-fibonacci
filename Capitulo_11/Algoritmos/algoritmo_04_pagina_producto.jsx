// Algoritmo 4: Pagina de Detalle de Producto
// Descripcion: Pagina completa con galeria, reviews y agregar al carrito

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function ProductoDetallePage() {
    const { id } = useParams();
    const { estaAutenticado } = useAuth();
    const [producto, setProducto] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [cantidad, setCantidad] = useState(1);
    const [enCarrito, setEnCarrito] = useState(false);

    useEffect(() => {
        cargarProducto();
    }, [id]);

    async function cargarProducto() {
        try {
            const res = await fetch(`http://localhost:3000/api/productos/${id}`);
            const data = await res.json();
            if (data.ok) setProducto(data.producto);
        } catch (e) {
            console.error(e);
        } finally {
            setCargando(false);
        }
    }

    async function agregarAlCarrito() {
        const token = localStorage.getItem('token');
        try {
            await fetch('http://localhost:3000/api/carrito', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ producto_id: parseInt(id), cantidad })
            });
            setEnCarrito(true);
            setTimeout(() => setEnCarrito(false), 2000);
        } catch (e) {
            alert('Error al agregar al carrito');
        }
    }

    if (cargando) return <div className="loading">Cargando...</div>;
    if (!producto) return <div className="error">Producto no encontrado</div>;

    return (
        <div className="producto-detalle">
            <div className="producto-layout">
                {/* Galeria */}
                <div className="producto-galeria">
                    <div className="imagen-principal">
                        {producto.imagen ? (
                            <img src={`http://localhost:3000/${producto.imagen}`} alt={producto.nombre} />
                        ) : (
                            <div className="placeholder-img">{producto.nombre[0]}</div>
                        )}
                    </div>
                </div>

                {/* Info */}
                <div className="producto-info">
                    <span className="categoria-badge">{producto.categoria_nombre}</span>
                    <h1>{producto.nombre}</h1>
                    <p className="descripcion">{producto.descripcion}</p>

                    <div className="precio-section">
                        <span className="precio">${producto.precio}</span>
                        {producto.stock > 0 ? (
                            <span className="stock-disponible">En stock ({producto.stock})</span>
                        ) : (
                            <span className="stock-agotado">Agotado</span>
                        )}
                    </div>

                    {producto.stock > 0 && (
                        <div className="compra-section">
                            <div className="cantidad-selector">
                                <button onClick={() => setCantidad(c => Math.max(1, c - 1))}>-</button>
                                <span>{cantidad}</span>
                                <button onClick={() => setCantidad(c => Math.min(producto.stock, c + 1))}>+</button>
                            </div>

                            {estaAutenticado ? (
                                <button 
                                    onClick={agregarAlCarrito} 
                                    className={`btn-agregar ${enCarrito ? 'agregado' : ''}`}
                                >
                                    {enCarrito ? 'Agregado!' : 'Agregar al Carrito'}
                                </button>
                            ) : (
                                <p className="login-msg">Inicia sesion para comprar</p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Reviews */}
            <ReviewsProducto productoId={id} />
        </div>
    );
}

function ReviewsProducto({ productoId }) {
    const [reviews, setReviews] = useState([]);
    const [nuevaReview, setNuevaReview] = useState({ rating: 5, comentario: '' });

    useEffect(() => {
        // Cargar reviews
        fetch(`http://localhost:3000/api/productos/${productoId}/reviews`)
            .then(r => r.json())
            .then(data => setReviews(data.reviews || []))
            .catch(() => setReviews([]));
    }, [productoId]);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Enviar review
        setReviews([...reviews, { id: Date.now(), usuario: 'Tu', ...nuevaReview }]);
        setNuevaReview({ rating: 5, comentario: '' });
    };

    const promedio = reviews.length > 0 
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    return (
        <div className="reviews-section">
            <h2>Reviews ({reviews.length}) {promedio > 0 && `- ${promedio}/5`}</h2>

            <form onSubmit={handleSubmit} className="review-form">
                <select value={nuevaReview.rating} onChange={e => setNuevaReview(r => ({...r, rating: parseInt(e.target.value)}))}>
                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} estrellas</option>)}
                </select>
                <textarea 
                    value={nuevaReview.comentario}
                    onChange={e => setNuevaReview(r => ({...r, comentario: e.target.value}))}
                    placeholder="Escribe tu review..."
                    required
                />
                <button type="submit">Publicar Review</button>
            </form>

            <div className="reviews-lista">
                {reviews.map(r => (
                    <div key={r.id} className="review-item">
                        <div className="review-header">
                            <strong>{r.usuario}</strong>
                            <span>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                        </div>
                        <p>{r.comentario}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ProductoDetallePage;
