import React from 'react';

export default function DishCard({ dish, onAdd }) {
  const price = Number(dish.price || 0);
  const options = Array.isArray(dish.options) ? dish.options : [];

  return (
    <article className="dish-card">
      <div className="dish-media">
        {dish.image_url ? (
          <img
            src={dish.image_url}
            alt={dish.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="dish-placeholder">Punto de Encuentro</div>
        )}
        {dish.category && <span className="dish-badge">{dish.category}</span>}
      </div>
      <div className="dish-body">
        <div className="dish-header">
          <h3>{dish.name}</h3>
          <strong className="dish-price">S/ {price.toFixed(2)}</strong>
        </div>
        {dish.description && <p className="dish-desc">{dish.description}</p>}
        {options.length > 0 && (
          <div className="dish-options-note">
            Opciones disponibles: {options.map((o) => o.name).join(', ')}
          </div>
        )}
        <button type="button" className="btn btn-primary btn-full" onClick={() => onAdd(dish)}>
          Agregar al pedido
        </button>
      </div>
    </article>
  );
}
