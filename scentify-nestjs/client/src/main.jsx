import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { StoreProvider, useStore } from './context/StoreContext';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import CartPanel from './components/CartPanel';
import LoginModal from './components/LoginModal';
import SignupModal from './components/SignupModal';
import CheckoutPanel from './components/CheckoutPanel';
import './style.css';

function Storefront() {
  const { products, loading, error, setError, user } = useStore();
  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [success, setSuccess] = useState('');

  function orderPlaced(orderId) {
    setCheckoutOpen(false);
    setCartOpen(false);
    setSuccess(orderId ? `Your order #${orderId} has been placed successfully.` : 'Your order has been placed successfully.');
  }

  return <>
    <Header onCart={() => setCartOpen(true)} onLogin={() => setLoginOpen(true)} onSignup={() => setSignupOpen(true)} />
    <main id="home">
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">THE ART OF PERSONAL SCENT</span><h1>Find the scent<br/><em>that is you.</em></h1><p>Thoughtfully selected fragrances for every mood, moment and memory.</p><a className="hero-link" href="#collection">Explore the collection <span>↗</span></a><div className="hero-note"><span>✦</span> Curated fragrances. Timeless impressions.</div></div>
        <div className="hero-visual"><div className="sun"></div><div className="hero-bottle"><div className="cap"></div><div className="neck"></div><div className="glass"><span>SCENTIFY</span><small>EAU DE PARFUM</small></div></div><div className="hero-caption">A fragrance is a story<br/>without words.</div></div>
      </section>
      <section className="collection" id="collection">
        <div className="section-heading"><div><span className="eyebrow">OUR SELECTION</span><h2>Signature fragrances</h2></div><span className="count">{products.length.toString().padStart(2, '0')} SELECTED SCENTS</span></div>
        {success && <div className="notice success-notice"><span>{success}</span><button onClick={() => setSuccess('')}>Dismiss</button></div>}
        {error && <div className="notice"><span>{error}</span><button onClick={() => setError('')}>Dismiss</button></div>}
        {loading ? <div className="loading">Discovering your next fragrance…</div> : products.length ? <div className="product-grid">{products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div> : <div className="empty-products">No products have been added yet. Add fragrances from your product API/database.</div>}
      </section>
      <section className="quote" id="about"><span>THE SCENT OF YOU</span><h2>“Luxury is in the details.<br/><i>Memory is in the fragrance.</i>”</h2><p>Discover the notes that make ordinary moments unforgettable.</p></section>
    </main>
    <footer><a className="brand" href="#home">SCENT<span>IFY</span></a><p>Fragrance, thoughtfully found.</p><small>© {new Date().getFullYear()} Scentify</small></footer>
    {cartOpen && <CartPanel onClose={() => setCartOpen(false)} onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }} />}
    {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} />}
    {signupOpen && <SignupModal onClose={() => setSignupOpen(false)} />}
    {checkoutOpen && (user ? <CheckoutPanel onClose={() => setCheckoutOpen(false)} onSuccess={orderPlaced} /> : <LoginModal onClose={() => setCheckoutOpen(false)} />)}
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><StoreProvider><Storefront /></StoreProvider></React.StrictMode>);
