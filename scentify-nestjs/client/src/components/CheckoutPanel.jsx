import { useState } from 'react';
import { useStore } from '../context/StoreContext';

export default function CheckoutPanel({ onClose, onSuccess }) {
  const { cart, total, placeOrder } = useStore();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await placeOrder(address, phone);
      onSuccess(result?.order?.id);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <div className="overlay" onClick={onClose}>
    <form className="login-modal checkout-modal" onClick={e => e.stopPropagation()} onSubmit={submit}>
      <button type="button" className="close" onClick={onClose}>✕</button>
      <span className="eyebrow">COMPLETE YOUR PURCHASE</span>
      <h2>Checkout</h2>
      <div className="checkout-summary">
        <span>{cart.reduce((n, item) => n + Number(item.quantity || 0), 0)} item(s)</span>
        <strong>Rs. {total.toLocaleString()}</strong>
      </div>
      <label>Delivery address<textarea required rows="3" value={address} onChange={e => setAddress(e.target.value)} placeholder="House, street, area, city" /></label>
      <label>Phone number<input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="03XXXXXXXXX" /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy || cart.length === 0}>{busy ? 'Placing order…' : 'Place order'}</button>
      <p className="hint">Your order will be saved to the Scentify orders table.</p>
    </form>
  </div>;
}
