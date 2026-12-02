import React, { useEffect, useMemo, useState } from 'react';
import {
  createOrder,
  fetchOrderTracking,
  fetchStorefrontMenu,
  getApiBaseUrl,
} from './api/client';
import DishCard from './components/DishCard';
import CartDrawer from './components/CartDrawer';
import TrackingBox from './components/TrackingBox';

const PREFERRED_ORDER = ['Entradas', 'Fondos', 'Bebidas', 'Postres'];

export default function App() {
  const [restaurant, setRestaurant] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);

  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [tracking, setTracking] = useState(null);

  const loadMenu = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchStorefrontMenu();
      setRestaurant(data.restaurant || null);
      setDishes(Array.isArray(data.dishes) ? data.dishes : []);
    } catch (err) {
      setLoadError(
        err.message ||
          `No se pudo cargar la carta desde ${getApiBaseUrl()}/menu. Verifica VITE_API_URL y CORS en el backend.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(dishes.map((d) => d.category).filter(Boolean))
    );
    unique.sort((a, b) => {
      const idxA = PREFERRED_ORDER.indexOf(a);
      const idxB = PREFERRED_ORDER.indexOf(b);
      const rankA = idxA === -1 ? PREFERRED_ORDER.length : idxA;
      const rankB = idxB === -1 ? PREFERRED_ORDER.length : idxB;
      if (rankA !== rankB) return rankA - rankB;
      return a.localeCompare(b, 'es');
    });
    return ['Todos', ...unique];
  }, [dishes]);

  const filteredDishes = useMemo(() => {
    return dishes.filter((dish) => {
      const matchesCat =
        selectedCategory === 'Todos' || dish.category === selectedCategory;
      const q = searchTerm.trim().toLowerCase();
      const matchesQuery =
        !q ||
        String(dish.name || '').toLowerCase().includes(q) ||
        String(dish.description || '').toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [dishes, selectedCategory, searchTerm]);

  const handleAddDish = (dish) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.dish.id === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.dish.id === dish.id
            ? { ...item, cantidad: Math.min(99, item.cantidad + 1) }
            : item
        );
      }
      return [...prev, { dish, cantidad: 1 }];
    });
  };

  const handleUpdateQty = (dishId, nextQty) => {
    if (nextQty <= 0) {
      handleRemoveDish(dishId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.dish.id === dishId
          ? { ...item, cantidad: Math.min(99, nextQty) }
          : item
      )
    );
  };

  const handleRemoveDish = (dishId) => {
    setCart((prev) => prev.filter((item) => item.dish.id !== dishId));
  };

  const handleClearCart = () => setCart([]);

  const handleCreateOrder = async (payload, proofFile) => {
    setSubmittingOrder(true);
    setOrderError('');
    try {
      const res = await createOrder(payload, proofFile);
      const createdId = res?.data?.id ?? res?.pedido_id ?? res?.id;
      const trackingToken = res?.data?.tracking_token ?? res?.tracking_token;

      setCart([]);

      if (createdId && trackingToken) {
        const trackData = await fetchOrderTracking(createdId, trackingToken);
        setTracking({
          orderId: createdId,
          token: trackingToken,
          data: trackData || res.data,
        });
      } else {
        setTracking({
          orderId: createdId || 'Nuevo',
          token: trackingToken || '',
          data: res?.data || { status: res?.message || 'Pedido registrado' },
        });
      }
    } catch (err) {
      setOrderError(err.message || 'No se pudo registrar el pedido.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const refreshTracking = async () => {
    if (!tracking?.orderId || !tracking?.token) return;
    try {
      const updated = await fetchOrderTracking(tracking.orderId, tracking.token);
      if (updated) {
        setTracking((prev) => ({ ...prev, data: updated }));
      }
    } catch {
      // Ignorar error puntual de actualización
    }
  };

  return (
    <div className="page-shell">
      <header className="hero-banner">
        <div className="container hero-inner">
          <div>
            <span className="eyebrow">Frontend React + Vite • Vercel</span>
            <h1>{restaurant?.name || 'Punto de Encuentro'}</h1>
            <p className="hero-subtitle">
              Carta digital conectada a tu API en Railway e imágenes en la nube.
            </p>
            {restaurant?.address && (
              <p className="hero-meta">{restaurant.address}</p>
            )}
          </div>
          <div className="hero-api-box">
            <span className="api-label">API conectada</span>
            <code className="api-url">{getApiBaseUrl()}</code>
            <button type="button" className="btn btn-secondary" onClick={loadMenu}>
              Recargar carta
            </button>
          </div>
        </div>
      </header>

      <main className="container main-layout">
        <section className="catalog-column">
          {tracking && (
            <TrackingBox
              tracking={tracking}
              onRefresh={refreshTracking}
              onClose={() => setTracking(null)}
            />
          )}

          <div className="toolbar">
            <div className="category-pills" role="tablist" aria-label="Categorías">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill ${selectedCategory === cat ? 'pill-active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <input
              type="search"
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar plato o bebida..."
              aria-label="Buscar plato"
            />
          </div>

          {loading && (
            <div className="status-box">Cargando carta desde el backend...</div>
          )}

          {!loading && loadError && (
            <div className="alert alert-error">
              <strong>Error al cargar la carta:</strong> {loadError}
            </div>
          )}

          {!loading && !loadError && filteredDishes.length === 0 && (
            <div className="status-box">
              No se encontraron platos con ese filtro.
            </div>
          )}

          {!loading && !loadError && filteredDishes.length > 0 && (
            <div className="dishes-grid">
              {filteredDishes.map((dish) => (
                <DishCard key={dish.id} dish={dish} onAdd={handleAddDish} />
              ))}
            </div>
          )}
        </section>

        <div className="cart-column">
          <CartDrawer
            items={cart}
            restaurant={restaurant}
            onUpdateQty={handleUpdateQty}
            onRemove={handleRemoveDish}
            onClear={handleClearCart}
            onSubmitOrder={handleCreateOrder}
            submitting={submittingOrder}
            errorMessage={orderError}
          />
        </div>
      </main>
    </div>
  );
}
