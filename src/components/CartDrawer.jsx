import React, { useState } from 'react';

export default function CartDrawer({
  items,
  restaurant,
  onUpdateQty,
  onRemove,
  onClear,
  onSubmitOrder,
  submitting,
  errorMessage,
}) {
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [tipoEntrega, setTipoEntrega] = useState(
    restaurant?.delivery_enabled ? 'delivery' : 'recojo'
  );
  const [direccion, setDireccion] = useState('');
  const [indicaciones, setIndicaciones] = useState('');
  const [deliveryZoneId, setDeliveryZoneId] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [metodoPago, setMetodoPago] = useState(
    restaurant?.yape?.available ? 'yape' : 'efectivo'
  );
  const [proofFile, setProofFile] = useState(null);

  const subtotal = items.reduce(
    (sum, entry) => sum + Number(entry.dish.price || 0) * entry.cantidad,
    0
  );

  const zones = Array.isArray(restaurant?.zones) ? restaurant.zones : [];
  const selectedZone = zones.find((z) => String(z.id) === String(deliveryZoneId));
  const deliveryFee =
    tipoEntrega === 'delivery'
      ? selectedZone
        ? Number(selectedZone.fee || 0)
        : Number(restaurant?.delivery_rate_per_km || 0)
      : 0;
  const estimatedTotal = subtotal + deliveryFee;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    const payload = {
      cliente: cliente.trim(),
      telefono: telefono.trim(),
      tipo_entrega: tipoEntrega,
      direccion: tipoEntrega === 'delivery' ? direccion.trim() : '',
      indicaciones: indicaciones.trim(),
      delivery_zone_id:
        tipoEntrega === 'delivery' && deliveryZoneId ? Number(deliveryZoneId) : undefined,
      coupon_code: couponCode.trim() ? couponCode.trim() : undefined,
      metodo_pago: metodoPago,
      items: items.map((entry) => ({
        plato_id: entry.dish.id,
        cantidad: entry.cantidad,
      })),
    };

    onSubmitOrder(payload, proofFile);
  };

  return (
    <aside className="cart-panel">
      <div className="cart-header">
        <h2>Tu pedido</h2>
        {items.length > 0 && (
          <button type="button" className="btn-link" onClick={onClear}>
            Vaciar
          </button>
        )}
      </div>

      {restaurant && restaurant.accepting_orders === false && (
        <div className="alert alert-warning">
          El restaurante figura fuera de horario o pausado en este momento.
        </div>
      )}

      {items.length === 0 ? (
        <p className="cart-empty">Selecciona platos de la carta para armar tu pedido.</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map((entry) => (
              <li key={entry.dish.id} className="cart-item">
                <div>
                  <strong>{entry.dish.name}</strong>
                  <div className="cart-item-sub">
                    S/ {Number(entry.dish.price || 0).toFixed(2)} c/u
                  </div>
                </div>
                <div className="cart-qty-controls">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(entry.dish.id, entry.cantidad - 1)}
                    aria-label="Restar cantidad"
                  >
                    -
                  </button>
                  <span>{entry.cantidad}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(entry.dish.id, entry.cantidad + 1)}
                    aria-label="Sumar cantidad"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="cart-remove"
                    onClick={() => onRemove(entry.dish.id)}
                    aria-label="Eliminar plato"
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="cart-summary">
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>S/ {subtotal.toFixed(2)}</strong>
            </div>
            <div className="summary-row">
              <span>Envío ({tipoEntrega})</span>
              <strong>S/ {deliveryFee.toFixed(2)}</strong>
            </div>
            <div className="summary-row summary-total">
              <span>Total estimado</span>
              <strong>S/ {estimatedTotal.toFixed(2)}</strong>
            </div>
          </div>

          <form className="checkout-form" onSubmit={handleSubmit}>
            <label>
              Nombre completo *
              <input
                type="text"
                required
                maxLength={100}
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                placeholder="Ej. María Quispe"
              />
            </label>

            <label>
              Teléfono / WhatsApp *
              <input
                type="tel"
                required
                maxLength={20}
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Ej. 987654321"
              />
            </label>

            <label>
              Tipo de entrega
              <select value={tipoEntrega} onChange={(e) => setTipoEntrega(e.target.value)}>
                <option value="recojo">Recojo en local</option>
                <option value="delivery">Delivery</option>
              </select>
            </label>

            {tipoEntrega === 'delivery' && (
              <>
                {zones.length > 0 && (
                  <label>
                    Zona de delivery
                    <select
                      value={deliveryZoneId}
                      onChange={(e) => setDeliveryZoneId(e.target.value)}
                    >
                      <option value="">Selecciona zona</option>
                      {zones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.name} (S/ {Number(z.fee || 0).toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label>
                  Dirección de entrega *
                  <input
                    type="text"
                    required={tipoEntrega === 'delivery'}
                    maxLength={255}
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Av. / Calle / Referencia en Ate"
                  />
                </label>
              </>
            )}

            <label>
              Método de pago
              <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
                <option value="efectivo">Efectivo</option>
                <option value="yape">Yape</option>
              </select>
            </label>

            {metodoPago === 'yape' && restaurant?.yape && (
              <div className="yape-box">
                <p>
                  <strong>Yape:</strong> {restaurant.yape.phone || 'Consultar en caja'}{' '}
                  {restaurant.yape.recipient ? `— ${restaurant.yape.recipient}` : ''}
                </p>
                {restaurant.yape.qr_image_url && (
                  <img
                    src={restaurant.yape.qr_image_url}
                    alt="QR Yape"
                    className="yape-qr"
                  />
                )}
                <label className="file-label">
                  Comprobante Yape (JPG/PNG, opcional al crear)
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            )}

            <label>
              Cupón promocional (opcional)
              <input
                type="text"
                maxLength={40}
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Ej. BIENVENIDA10"
              />
            </label>

            <label>
              Indicaciones adicionales
              <textarea
                rows={2}
                maxLength={500}
                value={indicaciones}
                onChange={(e) => setIndicaciones(e.target.value)}
                placeholder="Sin ají, cubiertos, etc."
              />
            </label>

            {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting}
            >
              {submitting ? 'Enviando pedido...' : 'Confirmar pedido'}
            </button>
          </form>
        </>
      )}
    </aside>
  );
}
