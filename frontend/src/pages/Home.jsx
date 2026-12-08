import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../App.css';
import API, { searchProducts } from '../services/api';

function App() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');

    if (savedUser && savedToken) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Unable to read saved user:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
  }, []);

  // Load the signed-in user's wishlist
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setWishlistIds([]);
      return;
    }

    API.get('/wishlist', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((response) => {
        const items = response.data.wishlist || [];
        setWishlistIds(items.map((item) => Number(item.product_id)));
      })
      .catch((error) => {
        console.error('Unable to load wishlist:', error);
      });
  }, [currentUser]);

  const handleWishlistToggle = async (productId) => {
    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    const alreadySaved = wishlistIds.includes(Number(productId));

    try {
      if (alreadySaved) {
        await API.delete(`/wishlist/${productId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setWishlistIds((previous) => previous.filter((id) => id !== Number(productId)));
      } else {
        await API.post(`/wishlist/${productId}`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setWishlistIds((previous) => [...previous, Number(productId)]);
      }
    } catch (error) {
      console.error('Wishlist update failed:', error);
      window.alert(error.response?.data?.message || 'Unable to update your wishlist. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    navigate('/');
  };

  const [keyword, setKeyword] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    seller: '',
    sort: ''
  });

  // Search Products
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!keyword.trim()) {
      setError('Please enter a product name.');
      setProducts([]);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await searchProducts(keyword, filters);

      setProducts(response.data.products);

      if (response.data.products.length === 0) {
        setError('No products found. Try another search.');
      }

      document.getElementById('products')?.scrollIntoView({
        behavior: 'smooth'
      });

    } catch (err) {
      console.error('Search Error:', err);
      setError('Unable to fetch products. Please try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Search from category cards
  const handleCategory = async (searchTerm) => {
    setKeyword(searchTerm);

    try {
      setLoading(true);
      setError('');

      const response = await searchProducts(searchTerm, filters);
      setProducts(response.data.products);

      if (response.data.products.length === 0) {
        setError('No products found in this category.');
      }

      document.getElementById('products')?.scrollIntoView({
        behavior: 'smooth'
      });

    } catch (err) {
      setError('Unable to fetch products.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Update filter values
  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Apply selected filters to the current search
  const applyFilters = async () => {
    if (filters.minPrice !== '' && filters.maxPrice !== '' &&
        Number(filters.minPrice) > Number(filters.maxPrice)) {
      setError('Minimum price cannot be greater than maximum price.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await searchProducts(keyword, filters);
      const resultProducts = response.data.products || [];

      setProducts(resultProducts);

      if (resultProducts.length === 0) {
        setError('No products match your selected filters.');
      }

      document.getElementById('products')?.scrollIntoView({
        behavior: 'smooth'
      });
    } catch (err) {
      console.error('Filter Error:', err);
      setError('Unable to apply filters. Please try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Clear all filters without changing the existing search keyword
  const resetFilters = async () => {
    const emptyFilters = {
      category: '',
      minPrice: '',
      maxPrice: '',
      seller: '',
      sort: ''
    };

    setFilters(emptyFilters);

    if (!keyword.trim()) {
      setProducts([]);
      setError('');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await searchProducts(keyword, emptyFilters);
      const resultProducts = response.data.products || [];

      setProducts(resultProducts);

      if (resultProducts.length === 0) {
        setError('No products found. Try another search.');
      }
    } catch (err) {
      console.error('Reset Filter Error:', err);
      setError('Unable to reset filters. Please try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { icon: '📱', name: 'Smartphones', search: 'iPhone', color: 'blue' },
    { icon: '💻', name: 'Laptops', search: 'Dell', color: 'purple' },
    { icon: '🎧', name: 'Headphones', search: 'Sony', color: 'orange' },
    { icon: '⌚', name: 'Smartwatches', search: 'Apple Watch', color: 'green' }
  ];

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <a href="/" className="logo">
          Price<span>Pilot</span>
          <small>SMART PRICE COMPARISON</small>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a href="#products">Compare Prices</a>
          <a href="#about">About Us</a>
        </div>

        <div className="nav-auth">
          {currentUser && <Link to="/wishlist" className="nav-wishlist-link">♡ Wishlist</Link>}
          {currentUser ? (
            <>
              <span className="nav-welcome">
                Welcome, {currentUser.full_name || currentUser.name || 'User'}
              </span>
              <button type="button" className="nav-login-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login-button">Login</Link>
              <Link to="/signup" className="nav-signup-button">Sign Up</Link>
            </>
          )}
          <a href="#products" className="nav-button">
            Explore Deals →
          </a>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero" id="home">

        <div className="hero-content">

          <div className="hero-badge">
            ✨ SMART SHOPPING STARTS HERE
          </div>

          <h1>
            Shop Smarter.
            <br />
            <span>Save Bigger.</span>
          </h1>

          <p>
            Stop overpaying for your favourite products.
            Compare prices across popular shopping platforms
            and discover the best deals in one place.
          </p>

          <form className="search-box" onSubmit={handleSearch}>
            <span className="search-icon">🔍</span>

            <input
              type="text"
              placeholder="Search smartphones, laptops, headphones..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Searching...' : 'Search Deals'}
            </button>
          </form>

          <div className="popular-searches">
            <span>Popular searches:</span>
            <button type="button" onClick={() => handleCategory('iPhone')}>
              iPhone
            </button>
            <button type="button" onClick={() => handleCategory('Samsung')}>
              Samsung
            </button>
            <button type="button" onClick={() => handleCategory('Dell')}>
              Dell
            </button>
          </div>

        </div>

        <div className="hero-visual">
          <div className="visual-circle">
            <div className="shopping-emoji">🛍️</div>
          </div>

          <div className="floating-card card-one">
            <span>💰</span>
            <div>
              <strong>Smart Savings</strong>
              <small>Find better deals</small>
            </div>
          </div>

          <div className="floating-card card-two">
            <span>🏷️</span>
            <div>
              <strong>Best Prices</strong>
              <small>Compare & choose</small>
            </div>
          </div>
        </div>

      </section>

      {/* FEATURES STRIP */}
      <section className="features-strip">

        <div className="feature-item">
          <span>🔎</span>
          <div>
            <h4>Easy Search</h4>
            <p>Find products quickly</p>
          </div>
        </div>

        <div className="feature-item">
          <span>💰</span>
          <div>
            <h4>Compare Prices</h4>
            <p>Explore different sellers</p>
          </div>
        </div>

        <div className="feature-item">
          <span>🏆</span>
          <div>
            <h4>Best Deals</h4>
            <p>Discover lower prices</p>
          </div>
        </div>

        <div className="feature-item">
          <span>⚡</span>
          <div>
            <h4>Save Time</h4>
            <p>Everything in one place</p>
          </div>
        </div>

      </section>

      {/* CATEGORIES */}
      <section className="categories" id="categories">

        <div className="section-heading">
          <span>EXPLORE OUR COLLECTION</span>
          <h2>Shop by Category</h2>
          <p>
            Find your favourite products across different categories.
          </p>
        </div>

        <div className="category-container">

          {categories.map((category) => (
            <div
              className={`category-card ${category.color}`}
              key={category.name}
              role="button"
              tabIndex={0}
              aria-label={`Explore ${category.name}`}
              onClick={() => handleCategory(category.search)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleCategory(category.search);
                }
              }}
            >
              <div className="category-icon">
                {category.icon}
              </div>

              <h3>{category.name}</h3>

              <p>Explore Products</p>

              <span className="category-arrow">→</span>
            </div>
          ))}

        </div>

      </section>

      {/* PRODUCTS / SEARCH RESULTS */}
      <section className="products" id="products">

        <div className="section-heading">
          <span>DISCOVER GREAT DEALS</span>
          <h2>
            {products.length > 0 ? 'Your Search Results' : 'Find Your Best Deal'}
          </h2>
          <p>
            Compare products and make smarter shopping decisions.
          </p>
        </div>

        {/* PRODUCT FILTERS */}
        <div className="product-filters">
          <div className="filter-heading">
            <h3>Refine Your Search</h3>
            <button type="button" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>

          <div className="filter-controls">
            <div className="filter-group">
              <label htmlFor="filter-category">Category</label>
              <select
                id="filter-category"
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
              >
                <option value="">All Categories</option>
                <option value="Smartphones">Smartphones</option>
                <option value="Laptops">Laptops</option>
                <option value="Headphones">Headphones</option>
                <option value="Smartwatches">Smartwatches</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="filter-min-price">Minimum Price (₹)</label>
              <input
                id="filter-min-price"
                type="number"
                name="minPrice"
                min="0"
                placeholder="Min price"
                value={filters.minPrice}
                onChange={handleFilterChange}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="filter-max-price">Maximum Price (₹)</label>
              <input
                id="filter-max-price"
                type="number"
                name="maxPrice"
                min="0"
                placeholder="Max price"
                value={filters.maxPrice}
                onChange={handleFilterChange}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="filter-seller">Seller</label>
              <select
                id="filter-seller"
                name="seller"
                value={filters.seller}
                onChange={handleFilterChange}
              >
                <option value="">All Sellers</option>
                <option value="Amazon">Amazon</option>
                <option value="Flipkart">Flipkart</option>
                <option value="Croma">Croma</option>
                <option value="Reliance Digital">Reliance Digital</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="filter-sort">Sort By</label>
              <select
                id="filter-sort"
                name="sort"
                value={filters.sort}
                onChange={handleFilterChange}
              >
                <option value="">Default</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

            <button
              type="button"
              className="apply-filter-button"
              onClick={applyFilters}
              disabled={loading}
            >
              {loading ? 'Applying...' : 'Apply Filters'}
            </button>
          </div>
        </div>

        {loading && (
          <div className="status-message">
            Searching for products...
          </div>
        )}

        {error && (
          <div className="status-message error-message">
            {error}
          </div>
        )}

        <div className="product-container">

          {products.map((product) => {
            const imageUrl =
              product.image_url ||
              product.image ||
              product.product_image ||
              product.thumbnail;

            const category = (product.category_name || '').toLowerCase();
            const fallbackIcon = category.includes('phone')
              ? '📱'
              : category.includes('laptop') || category.includes('computer')
              ? '💻'
              : category.includes('headphone') || category.includes('audio')
              ? '🎧'
              : category.includes('watch')
              ? '⌚'
              : '🛍️';

            return (
              <article className="product-card" key={product.product_id}>
                <div className="product-card-topline">
                  <span className="product-category">
                    {product.category_name || 'Electronics'}
                  </span>
                  <span className="product-card-label">PRICEPILOT PICK</span>
                </div>

                <div className="product-image-wrap">
                  <button
                    type="button"
                    className={`wishlist-heart ${wishlistIds.includes(Number(product.product_id)) ? 'is-saved' : ''}`}
                    onClick={() => handleWishlistToggle(product.product_id)}
                    aria-label={wishlistIds.includes(Number(product.product_id)) ? 'Remove from wishlist' : 'Add to wishlist'}
                    title={wishlistIds.includes(Number(product.product_id)) ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    {wishlistIds.includes(Number(product.product_id)) ? '♥' : '♡'}
                  </button>
                  {imageUrl ? (
                    <img
                      className="product-image"
                      src={imageUrl}
                      alt={product.product_name || 'Product'}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                        event.currentTarget.nextElementSibling.style.display = 'grid';
                      }}
                    />
                  ) : null}
                  <div
                    className="product-image-fallback"
                    style={{ display: imageUrl ? 'none' : 'grid' }}
                    aria-hidden="true"
                  >
                    {fallbackIcon}
                  </div>
                  <span className="image-corner-tag">Compare & save</span>
                </div>

                <div className="product-card-details">
                  <p className="product-eyebrow">PRODUCT DISCOVERY</p>
                  <h3>{product.product_name}</h3>
                  <p className="product-brand">
                    <span>Brand</span>
                    <strong>{product.brand || 'Not specified'}</strong>
                  </p>
                </div>

                <button
                  className="compare-button"
                  onClick={() => {
                    window.location.href = `/product/${product.product_id}`;
                  }}
                >
                  Compare seller prices <span aria-hidden="true">→</span>
                </button>
              </article>
            );
          })}

        </div>

        {products.length === 0 && !loading && !error && (
          <div className="empty-state">
            <div>🛒</div>
            <h3>Ready to find a great deal?</h3>
            <p>Search for your favourite product to get started.</p>
          </div>
        )}

      </section>

      {/* WHY CHOOSE US */}
      <section className="why-section" id="about">

        <div className="section-heading">
          <span>WHY PRICEPILOT?</span>
          <h2>Make Every Purchase Smarter</h2>
          <p>
            Everything you need to make informed shopping decisions.
          </p>
        </div>

        <div className="why-container">

          <div className="why-card">
            <span>🔍</span>
            <h3>Search Easily</h3>
            <p>
              Find your desired products using our simple search experience.
            </p>
          </div>

          <div className="why-card">
            <span>📊</span>
            <h3>Compare Prices</h3>
            <p>
              Explore prices from different sellers before making a purchase.
            </p>
          </div>

          <div className="why-card">
            <span>💎</span>
            <h3>Shop Smartly</h3>
            <p>
              Identify affordable options and make better buying decisions.
            </p>
          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-content">

          <div className="footer-brand">
            <h2>Price<span>Pilot</span></h2>
            <p>
              Your smart companion for comparing prices
              and discovering better shopping deals.
            </p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#categories">Categories</a>
            <a href="#products">Compare Prices</a>
            <a href="#about">About Us</a>
          </div>

          <div className="footer-links">
            <h3>Categories</h3>
            <a href="#categories">Smartphones</a>
            <a href="#categories">Laptops</a>
            <a href="#categories">Headphones</a>
            <a href="#categories">Smartwatches</a>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 PricePilot. All Rights Reserved.
          <span>Shop Smart. Save More. 💙</span>
        </div>

      </footer>

    </div>
  );
}

export default App;