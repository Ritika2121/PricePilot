import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import '../App.css';

function Wishlist() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWishlist = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await API.get('/wishlist', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setItems(response.data.wishlist || []);
    } catch (err) {
      console.error('Wishlist load error:', err);
      setError(err.response?.data?.message || 'Unable to load your wishlist.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const removeItem = async (productId) => {
    const token = localStorage.getItem('token');
    try {
      await API.delete(`/wishlist/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setItems((previous) => previous.filter(
        (item) => Number(item.product_id) !== Number(productId)
      ));
    } catch (err) {
      console.error('Wishlist remove error:', err);
      window.alert(err.response?.data?.message || 'Unable to remove this product.');
    }
  };

  return (
    <main className="wishlist-page">
      <header className="wishlist-header">
        <div>
          <span className="wishlist-eyebrow">YOUR SAVED PICKS</span>
          <h1>My Wishlist <span>♡</span></h1>
          <p>Keep the products you love in one place.</p>
        </div>
        <Link to="/" className="wishlist-back-link">← Continue shopping</Link>
      </header>

      {loading && <div className="wishlist-state">Loading your wishlist...</div>}
      {!loading && error && <div className="wishlist-state wishlist-error">{error}</div>}

      {!loading && !error && items.length === 0 && (
        <section className="wishlist-empty">
          <div>♡</div>
          <h2>Your wishlist is waiting</h2>
          <p>Save products from the homepage by tapping the heart icon.</p>
          <Link to="/" className="wishlist-shop-button">Explore products</Link>
        </section>
      )}

      {!loading && !error && items.length > 0 && (
        <section className="wishlist-grid">
          {items.map((item) => (
            <article className="wishlist-card" key={item.wishlist_id || item.product_id}>
              <div className="wishlist-card-image">
                {item.image_url || item.image || item.product_image ? (
                  <img
                    src={item.image_url || item.image || item.product_image}
                    alt={item.product_name || 'Saved product'}
                    onError={(event) => { event.currentTarget.style.display = 'none'; }}
                  />
                ) : <span>🛍️</span>}
              </div>
              <div className="wishlist-card-info">
                <span>{item.category_name || 'Saved product'}</span>
                <h2>{item.product_name}</h2>
                {item.brand && <p>Brand: {item.brand}</p>}
                <div className="wishlist-card-actions">
                  <button
                    type="button"
                    className="wishlist-compare-button"
                    onClick={() => navigate(`/product/${item.product_id}`)}
                  >
                    Compare prices →
                  </button>
                  <button
                    type="button"
                    className="wishlist-remove-button"
                    onClick={() => removeItem(item.product_id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Wishlist;
