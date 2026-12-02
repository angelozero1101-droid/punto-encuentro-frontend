import React, { useState } from 'react';
import { uploadOrderProof } from '../api/client';

export default function TrackingBox({ tracking, onRefresh, onClose }) {
  const [proofFile, setProofFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  if (!tracking) return null;

  const { orderId, token, data } = tracking;

  const handleUploadProof = async (e) => {
    e.preventDefault();
    if (!proofFile) return;
    setUploading(true);
    setStatusMsg('');
    try {
      const res = await uploadOrderProof(orderId, token, proofFile);
      setStatusMsg(res?.message || 'Comprobante enviado.');
      setProofFile(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      setStatusMsg(err.message || 'No se pudo subir el comprobante.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="tracking-card">
      <div className="tracking-header">
        <div>
          <span className="eyebrow">Seguimiento en vivo</span>
          <h3>Pedido #{data?.id ?? orderId}</h3>
        </div>
        <div className="tracking-actions">
          {onRefresh && (
            <button type="button" className="btn btn-secondary" onClick={onRefresh}>
              Actualizar estado
            </button>
          )}
          {onClose && (
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cerrar
            </button>
          )}
        </div>
      </div>

      {data && (
        <div className="tracking-grid">
          <div>
            <strong>Estado del pedido:</strong> <span>{data.status}</span>
          </div>
          <div>
            <strong>Pago:</strong>{' '}
            <span>
              {data.payment_method} ({data.payment_status})
            </span>
          </div>
          <div>
            <strong>Entrega:</strong> <span>{data.delivery_type}</span>
          </div>
          <div>
            <strong>Total:</strong> <span>S/ {Number(data.total || 0).toFixed(2)}</span>
          </div>
        </div>
      )}

      {data?.payment_method === 'yape' && data?.payment_status !== 'verificado' && (
        <form className="proof-form" onSubmit={handleUploadProof}>
          <label>
            Adjuntar o actualizar comprobante de Yape (JPG / PNG)
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={(e) => setProofFile(e.target.files?.[0] || null)}
            />
          </label>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!proofFile || uploading}
          >
            {uploading ? 'Subiendo...' : 'Enviar comprobante'}
          </button>
        </form>
      )}

      {statusMsg && <p className="tracking-msg">{statusMsg}</p>}
    </section>
  );
}
