import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { request } from '../services/api';

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('scentifyUser') || 'null'); }
    catch { return null; }
  });
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function refreshProducts() {
    const result = await request('/products');
    setProducts(Array.isArray(result) ? result : result.data || []);
  }

  async function refreshCart(userId = user?.id) {
    if (!userId) { setCart([]); return; }
    const result = await request(`/cart/${userId}`);
    setCart(Array.isArray(result) ? result : result.data || []);
  }

  useEffect(() => {
    refreshProducts()
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user?.id) { setCart([]); return; }
    refreshCart(user.id).catch(e => setError(e.message));
  }, [user]);

  function saveUser(account) {
    localStorage.setItem('scentifyUser', JSON.stringify(account));
    setUser(account);
    setError('');
  }

  async function signup(name, email, password) {
    const account = await request('/users/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    saveUser(account);
    return account;
  }

  async function login(email, password) {
    const account = await request('/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    saveUser(account);
    return account;
  }

  function logout() {
    localStorage.removeItem('scentifyUser');
    setUser(null);
    setCart([]);
  }

  async function addToCart(productId) {
    if (!user?.id) throw new Error('Please log in before adding products to your cart.');
    await request(`/cart/${user.id}/items`, {
      method: 'POST', body: JSON.stringify({ productId, quantity: 1 }),
    });
    await refreshCart(user.id);
  }

  async function changeQuantity(productId, quantity) {
    await request(`/cart/${user.id}/items/${productId}`, {
      method: 'PUT', body: JSON.stringify({ quantity }),
    });
    await refreshCart(user.id);
  }

  async function removeFromCart(productId) {
    await request(`/cart/${user.id}/items/${productId}`, { method: 'DELETE' });
    await refreshCart(user.id);
  }

  async function placeOrder(address, phone) {
    if (!user?.id) throw new Error('Please log in before placing an order.');
    const result = await request('/orders', {
      method: 'POST',
      body: JSON.stringify({ userId: user.id, address, phone }),
    });
    setCart([]);
    await refreshProducts();
    return result;
  }

  const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const total = cart.reduce((sum, item) => sum + Number(item.product?.price || 0) * Number(item.quantity || 0), 0);
  const value = useMemo(() => ({
    user, products, cart, loading, error, setError, login, signup, logout,
    addToCart, changeQuantity, removeFromCart, placeOrder, refreshProducts,
    cartCount, total,
  }), [user, products, cart, loading, error, cartCount, total]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
