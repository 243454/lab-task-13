import { useStore } from '../context/StoreContext';
export default function Header({ onCart, onLogin, onSignup }) {
  const { user, logout, cartCount } = useStore();
  return <header className="topbar">
    <a className="brand" href="#home">SCENT<span>IFY</span></a>
    <nav><a href="#collection">Collection</a><a href="#about">Our Story</a></nav>
    <div className="header-actions">
      {user ? <><span className="welcome">Hi, {user.name}</span><button className="text-btn" onClick={logout}>Log out</button></> : <><button className="text-btn" onClick={onLogin}>Log in</button><button className="text-btn" onClick={onSignup}>Sign up</button></>}
      <button className="cart-btn" onClick={onCart}>Bag <b>{cartCount}</b></button>
    </div>
  </header>;
}
