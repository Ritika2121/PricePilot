import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../services/api";
import PriceHistoryChart from "../components/PriceHistoryChart";
import "./ProductDetails.css";


function Icon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    arrow: <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
    external: <><path d="M14 4h6v6" /><path d="M10 14 20 4" /><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    store: <><path d="M3 10h18l-1.2-5H4.2L3 10Z" /><path d="M5 10v9h14v-9" /><path d="M9 19v-5h6v5" /><path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /></>,
    chart: <><path d="M4 19V5" /><path d="M4 19h17" /><path d="m7 15 4-4 3 2 5-6" /><path d="M16 7h3v3" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    tag: <><path d="M20 13 11 22l-9-9V4h9l9 9Z" /><circle cx="7.5" cy="8.5" r="1" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></>,
  };

  return <svg {...common}>{paths[name] || paths.info}</svg>;
}

function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchProductPrices = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await API.get(`/products/${id}/prices`);
        if (active) setProduct(response.data);
      } catch (err) {
        if (active) setError("We couldn't load this product right now. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProductPrices();
    return () => { active = false; };
  }, [id]);

  const prices = useMemo(() => {
    return (product?.prices || [])
      .map((item) => ({ ...item, numericPrice: Number(item.price) }))
      .filter((item) => Number.isFinite(item.numericPrice) && item.numericPrice > 0)
      .sort((a, b) => a.numericPrice - b.numericPrice);
  }, [product]);

  if (loading) {
    return (
      <main className="details-state">
        <div className="state-mark"><span /></div>
        <p className="eyebrow">PRICEPILOT INTELLIGENCE</p>
        <h2>Finding the best available offers</h2>
        <p className="state-copy">Checking the seller prices for this product…</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="details-state">
        <div className="state-icon"><Icon name="info" size={26} /></div>
        <p className="eyebrow">PRODUCT UNAVAILABLE</p>
        <h2>{error || "We couldn't find this product."}</h2>
        <Link to="/" className="primary-action"><Icon name="arrow" size={17} /> Back to search</Link>
      </main>
    );
  }

  const productName = product.lowestPrice?.product_name || product.product_name || "Product";
  const lowestPrice = Number(
    product.lowestPrice?.price ?? (prices.length ? prices[0].numericPrice : 0)
  );
  const highestPrice = prices.length ? prices[prices.length - 1].numericPrice : 0;
  const priceSpread = Math.max(0, highestPrice - lowestPrice);
  const savingsPercent = highestPrice > 0 ? Math.round((priceSpread / highestPrice) * 100) : 0;
  const formatPrice = (price) => `₹${Number(price).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
  const bestOffer = prices[0];
  const bestSellerName = bestOffer?.seller_name || product.lowestPrice?.seller_name || "Top listed retailer";

  return (
    <div className="details-page">
      <nav className="details-navbar">
        <Link to="/" className="details-logo" aria-label="PricePilot home">
          <span className="logo-symbol">P</span>
          <span className="logo-word">Price<span>Pilot</span><small>SMARTER BUYING DECISIONS</small></span>
        </Link>
        <div className="nav-right">
          <span className="nav-status"><i /> Comparison ready</span>
          <Link to="/" className="back-home"><Icon name="arrow" size={16} /> Back to search</Link>
        </div>
      </nav>

      <div className="breadcrumb">
        <Link to="/">Home</Link><span>/</span><span>Products</span><span>/</span><strong>{productName}</strong>
      </div>

      <main>
        <section className="product-hero">
          <div className="hero-grid-glow" />
          <div className="product-intro">
            <div className="product-label"><span className="live-dot" /> PRODUCT PRICE INTELLIGENCE</div>
            <p className="hero-kicker">MAKE EVERY PURCHASE COUNT</p>
            <h1>{productName}</h1>
            <p className="hero-description">Compare offers from multiple retailers, see where the price stands, and choose the deal that makes the most sense.</p>
            <div className="trust-points">
              <span><Icon name="shield" size={17} /> Seller-wise comparison</span>
              <span><Icon name="check" size={17} /> Lowest offer identified</span>
            </div>
          </div>

          <aside className="best-deal-panel">
            <div className="deal-panel-top">
              <div className="deal-icon"><Icon name="tag" size={23} /></div>
              <div>
                <span className="deal-overline">BEST AVAILABLE OFFER</span>
                <p>Lowest listed price at <strong>{bestSellerName}</strong></p>
              </div>
              <span className="deal-live"><i /> BEST DEAL</span>
            </div>
            <div className="deal-price">{formatPrice(lowestPrice)}</div>
            <div className="deal-saving-note">
              {priceSpread > 0
                ? `Save up to ${formatPrice(priceSpread)} compared with the highest listed offer`
                : "The lowest listed price across available sellers"}
            </div>
            {bestOffer?.product_url && (
              <a className="deal-cta" href={bestOffer.product_url} target="_blank" rel="noopener noreferrer">
                Get this deal <Icon name="external" size={16} />
              </a>
            )}
            <div className="deal-divider" />
            <div className="deal-panel-bottom">
              <span><Icon name="store" size={16} /> {prices.length} seller{prices.length === 1 ? "" : "s"} compared</span>
              <span className="verified-label"><Icon name="check" size={15} /> Lowest found</span>
            </div>
          </aside>

          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
        </section>

        <section className="insight-strip" aria-label="Price comparison summary">
          <div className="insight-item"><span className="insight-icon blue"><Icon name="store" /></span><div><strong>{prices.length}</strong><small>Available sellers</small></div></div>
          <div className="insight-item"><span className="insight-icon green"><Icon name="chart" /></span><div><strong>{formatPrice(priceSpread)}</strong><small>Price difference</small></div></div>
          <div className="insight-item"><span className="insight-icon violet"><Icon name="tag" /></span><div><strong>{savingsPercent}%</strong><small>Potential saving vs. highest</small></div></div>
          <div className="insight-caption">Calculated from the offers currently listed below.</div>
        </section>

        <section className="seller-section">
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">THE MARKETPLACE SNAPSHOT</p>
              <h2>Compare retailer offers<span>.</span></h2>
              <p className="section-description">Offers are ranked from the lowest price to the highest.</p>
            </div>
            <div className="sort-indicator"><Icon name="chart" size={17} /><span>Sorted by <strong>lowest price</strong></span></div>
          </div>

          {prices.length > 0 ? (
            <div className="seller-list">
              {prices.map((item, index) => {
                const isBestDeal = item.numericPrice === lowestPrice;
                const difference = Math.max(0, item.numericPrice - lowestPrice);
                const barWidth = highestPrice === lowestPrice ? 100 : Math.max(12, (item.numericPrice / highestPrice) * 100);
                const sellerName = item.seller_name || "Retailer";
                return (
                  <article className={`seller-row ${isBestDeal ? "seller-row-best" : ""}`} key={`${sellerName}-${item.product_url || index}`}>
                    <div className="seller-rank">{String(index + 1).padStart(2, "0")}</div>
                    <div className="seller-brand-block">
                      <div className={`seller-brand-mark ${isBestDeal ? "brand-best" : ""}`}>{sellerName}</div>
                      <span className="seller-subtitle">{isBestDeal ? "Lowest available offer" : "Listed retailer offer"}</span>
                      <span className={`seller-availability ${
                        item.availability === undefined || item.availability === null || item.availability === ""
                          ? "availability-unknown"
                          : [true, 1, "1", "true", "available", "in stock", "in_stock"].includes(
                              typeof item.availability === "string"
                                ? item.availability.trim().toLowerCase()
                                : item.availability
                            )
                            ? "availability-in-stock"
                            : "availability-unavailable"
                      }`}>
                        {item.availability === undefined || item.availability === null || item.availability === ""
                          ? "Availability not provided"
                          : [true, 1, "1", "true", "available", "in stock", "in_stock"].includes(
                              typeof item.availability === "string"
                                ? item.availability.trim().toLowerCase()
                                : item.availability
                            )
                            ? "In stock"
                            : "Currently unavailable"}
                      </span>
                    </div>
                    <div className="seller-price-block">
                      <strong className="seller-price">{formatPrice(item.numericPrice)}</strong>
                      <span className="seller-difference">{isBestDeal ? "Best price in this comparison" : `${formatPrice(difference)} above the lowest offer`}</span>
                    </div>
                    <div className="price-track-wrap" aria-label={`Price level ${Math.round(barWidth)} percent`}>
                      <div className="price-track"><span style={{ width: `${barWidth}%` }} /></div>
                      <small>PRICE LEVEL</small>
                    </div>
                    <div className="seller-action-wrap">
                      {isBestDeal && <span className="best-price-pill"><Icon name="check" size={13} /> BEST PRICE</span>}
                      <a href={item.product_url || undefined} target="_blank" rel="noopener noreferrer" className={`store-button ${!item.product_url ? "store-button-disabled" : ""}`} aria-disabled={!item.product_url} onClick={(event) => { if (!item.product_url) event.preventDefault(); }}>
                        Visit store <Icon name="external" size={16} />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-offers"><div className="empty-icon"><Icon name="store" size={25} /></div><h3>No seller offers yet</h3><p>There are currently no valid prices available for this product. Please check again later.</p></div>
          )}

          <div className="comparison-disclaimer"><Icon name="info" size={17} /><span>Prices are displayed as returned by the available seller listings. Confirm the final price, delivery charges and availability on the retailer's website before purchasing.</span></div>
        </section>
         {/* Price History and Trend Graph */}
        <PriceHistoryChart productId={id} />
      </main>

      <footer className="details-footer">
        <div className="footer-inner">
          <Link to="/" className="footer-brand">Price<span>Pilot</span></Link>
          <p>Clarity before checkout. Better decisions with every comparison.</p>
          <span className="footer-copy">© 2026 PricePilot</span>
        </div>
      </footer>
    </div>
  );
}

export default ProductDetails;
