import { useState } from 'react';
import { useStore } from '../context/StoreContext';

export default function SignupModal({ onClose }) {
  const { signup } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try { await signup(name, email, password); onClose(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <div className="overlay" onClick={onClose}>
    <form className="login-modal" onClick={e => e.stopPropagation()} onSubmit={submit}>
      <button type="button" className="close" onClick={onClose}>✕</button>
      <span className="eyebrow">JOIN SCENTIFY</span>
      <h2>Create your account</h2>
      <label>Full name<input required value={name} onChange={e => setName(e.target.value)} /></label>
      <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Password<input type="password" minLength="6" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      <p className="hint">Your account is saved in the Scentify PostgreSQL database.</p>
    </form>
  </div>;
}
