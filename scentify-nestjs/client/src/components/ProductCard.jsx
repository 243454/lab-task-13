import { useStore } from '../context/StoreContext';
export default function ProductCard({ product, index }) {
  const { addToCart, user, setError } = useStore();
  const shades = ['#e9d8d3','#d9c5b4','#eadfe8','#d7d9cd'];
  async function add() { try { await addToCart(product.id); setError(''); } catch(e) { setError(e.message); } }
  return <article className="product-card"><div className="product-art" style={{background:shades[index%shades.length]}}><span className="bottle"><i></i><strong>{(product.name||'S').slice(0,1).toUpperCase()}</strong></span><span className="product-number">SCENT Nº {String(index+1).padStart(2,'0')}</span></div><div className="product-info"><div><h3>{product.name}</h3><p>{product.description || 'A distinctive fragrance made to leave a lasting impression.'}</p></div><div className="product-buy"><strong>Rs. {Number(product.price).toLocaleString()}</strong><button onClick={add} disabled={!product.stock}>＋ Add</button></div><small>{product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}</small></div></article>;
}
