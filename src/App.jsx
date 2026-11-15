
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import ProductDetails from "./ProductDetails";
import { useState, useEffect } from "react";
import {
  Search, ShoppingBag, Heart, ArrowRight, Menu,
  Sparkles, Star, Leaf, Gift, Plus, Minus, Trash2, X
} from "lucide-react";
import "./App.css";

const categories = [
  { name: "Home & Living", image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=600&q=80" },
  { name: "Jewelry", image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=600&q=80" },
  { name: "Art & Prints", image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=600&q=80" },
  { name: "Accessories", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80" },
];

const products = [
  { id: 1, name: "Handcrafted Ceramic Vase", seller: "Clay & Soul Studio", price: 1299, image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=85", tag: "Bestseller", category: "Home & Living" },
  { id: 2, name: "Minimal Gold Earrings", seller: "Little Gold Atelier", price: 899, image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85", tag: "Handmade", category: "Jewelry" },
  { id: 3, name: "Botanical Art Print", seller: "Paper & Petals", price: 649, image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=85", tag: "New", category: "Art & Prints" },
  { id: 4, name: "Woven Everyday Tote", seller: "The Woven Nest", price: 1599, image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85", tag: "Popular", category: "Accessories" },
];

function App() {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("artisan-cart") || "[]"));
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem("artisan-wishlist") || "[]"));
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("artisan-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("artisan-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = (product) => {
    setCart((previous) => {
      const existing = previous.find((item) => item.id === product.id);
      if (existing) {
        return previous.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...previous, { ...product, quantity: 1 }];
    });
  };

  const changeQuantity = (id, amount) => {
    setCart((previous) =>
      previous
        .map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item)
        .filter((item) => item.quantity > 0)
    );
  };

  const toggleWishlist = (product) => {
    setWishlist((previous) =>
      previous.some((item) => item.id === product.id)
        ? previous.filter((item) => item.id !== product.id)
        : [...previous, product]
    );
  };

  const isWishlisted = (id) => wishlist.some((item) => item.id === id);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const visibleProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.seller.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || product.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
  <BrowserRouter>
    <div className="store">
      <div className="announcement">
        <Sparkles size={14} />
        <span>Made with love, crafted by hand.</span>
        <span className="announcement-extra">Discover independent creators →</span>
      </div>

      <header className="navbar">
        <a className="brand" href="#">
          artisan<span>’</span>s corner
          <small>THE ART OF HANDMADE</small>
        </a>

        <nav className="nav-links">
          <a href="#categories">Explore</a>
          <a href="#products">Shop</a>
          <a href="#story">Our Story</a>
          <a href="#makers">Meet the Makers</a>
        </nav>

        <div className="nav-actions">
          <button aria-label="Search" onClick={() => document.getElementById("product-search")?.focus()}><Search /></button>
          <button aria-label="Wishlist" onClick={() => setWishlistOpen(true)}>
            <Heart />
            {wishlist.length > 0 && <span className="nav-count">{wishlist.length}</span>}
          </button>
          <button aria-label="Shopping bag" onClick={() => setCartOpen(true)}>
            <ShoppingBag />
            {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
          </button>
          <button className="menu-button" aria-label="Menu"><Menu /></button>
        </div>
      </header>

      <Routes>
  <Route
    path="/"
    element={
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Leaf size={15} /> A MARKETPLACE WITH SOUL</div>
            <h1>Little things.<br /><em>Big feelings.</em></h1>
            <p>Discover thoughtfully handmade treasures from independent artists and makers who put a little piece of themselves into everything.</p>
            <a className="primary-button" href="#products">Explore the collection <ArrowRight size={17} /></a>
            <div className="hero-note">
              <span className="note-stars">★★★★★</span>
              <span>Loved by people who love meaningful things</span>
            </div>
          </div>
          <div className="hero-image">
            <img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=90" alt="Beautiful handmade pottery and artisan objects" />
            <div className="floating-card">
              <span className="floating-icon"><Gift size={20} /></span>
              <div><strong>Made, not manufactured.</strong><small>Every piece tells a story.</small></div>
            </div>
            <div className="hero-image-label">Objects with a little more meaning.</div>
          </div>
        </section>

        <section className="trust-strip">
          <div><Leaf /> Thoughtfully handmade</div>
          <div><Heart /> Independent creators</div>
          <div><Sparkles /> One-of-a-kind finds</div>
        </section>

        <section className="section" id="categories">
          <div className="section-heading">
            <div><span className="eyebrow">FIND YOUR KIND OF BEAUTIFUL</span><h2>Explore the little things</h2></div>
            <a href="#products" className="text-link">View everything <ArrowRight size={16} /></a>
          </div>
          <div className="category-grid">
            {categories.map((item) => (
              <button className="category-card" key={item.name} onClick={() => { setCategory(item.name); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}>
                <img src={item.image} alt={item.name} />
                <span>{item.name}<ArrowRight size={15} /></span>
              </button>
            ))}
          </div>
        </section>

        <section className="section products-section" id="products">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MADE BY HAND, PICKED WITH HEART</span>
              <h2>Pieces worth keeping</h2>
              <p className="section-description">Small-batch creations. Big-time character.</p>
            </div>
            <a href="#products" className="text-link" onClick={() => setCategory("All")}>Shop all <ArrowRight size={16} /></a>
          </div>

          <div className="shop-controls">
            <div className="search-box">
              <Search size={18} />
              <input id="product-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search handmade products..." />
            </div>
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter category">
              <option value="All">All categories</option>
              {categories.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
            </select>
          </div>

          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <Link to={`/product/${product.id}`} className="product-details-link">
  <img src={product.image} alt={product.name} />
</Link>
                  <span className="product-tag">{product.tag}</span>
                  <button className={`wishlist ${isWishlisted(product.id) ? "active" : ""}`} aria-label={`Wishlist ${product.name}`} onClick={() => toggleWishlist(product)}>
                    <Heart size={18} fill={isWishlisted(product.id) ? "currentColor" : "none"} />
                  </button>
                </div>
                <div className="product-info">
                  <span className="seller">{product.seller}</span>
                  <h3>
  <Link to={`/product/${product.id}`} className="product-title-link">
    {product.name}
  </Link>
</h3>
                  <div className="product-bottom">
                    <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                    <span className="rating"><Star size={13} fill="currentColor" /> 4.9</span>
                  </div>
                  <button className="add-cart-button" onClick={() => addToCart(product)}>Add to cart <ShoppingBag size={16} /></button>
                </div>
              </article>
            ))}
          </div>
          {visibleProducts.length === 0 && <p className="empty-message">No products found. Try another search.</p>}
        </section>

        <section className="maker-banner" id="makers">
          <div className="maker-copy">
            <span className="eyebrow">FOR THE HANDS THAT CREATE</span>
            <h2>Your hands.<br /><em>Your story.</em></h2>
            <p>Have something beautiful to share with the world? Your little workshop deserves a big stage.</p>
            <a className="primary-button" href="#story">Become a maker <ArrowRight size={17} /></a>
          </div>
          <img src="https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1000&q=85" alt="Artist working on handmade creations" />
        </section>

        <section className="newsletter" id="story">
          <span className="eyebrow">A LITTLE LOVE IN YOUR INBOX</span>
          <h2>Good things are being made.</h2>
          <p>Get first dibs on lovely finds, maker stories, and little surprises.</p>
          <form onSubmit={(e) => { e.preventDefault(); alert("Thanks for joining Artisan's Corner!"); }}>
            <input type="email" placeholder="Your email address" aria-label="Email address" required />
            <button type="submit">Count me in <ArrowRight size={16} /></button>
          </form>
          <small>No spam. Just handmade happiness.</small>
        </section>
            </main>
    }
  />

  <Route
    path="/product/:id"
    element={
      <ProductDetails
        products={products}
        addToCart={addToCart}
        toggleWishlist={toggleWishlist}
        isWishlisted={isWishlisted}
      />
    }
  />
</Routes>

      <footer className="footer">
        <a className="brand" href="#">artisan<span>’</span>s corner<small>THE ART OF HANDMADE</small></a>
        <p>Made for the love of little things. © 2026 Artisan's Corner.</p>
      </footer>

      {/* CART PANEL */}
      {cartOpen && (
        <div className="overlay" onClick={() => setCartOpen(false)}>
          <div className="side-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header"><h2>Your Shopping Bag ({cartCount})</h2><button onClick={() => setCartOpen(false)}><X /></button></div>
            {cart.length === 0 ? <p className="empty-message">Your bag is waiting for something lovely. ♡</p> : (
              <>
                <div className="panel-items">
                  {cart.map((item) => (
                    <div className="panel-item" key={item.id}>
                      <img src={item.image} alt={item.name} />
                      <div className="panel-item-info">
                        <strong>{item.name}</strong><span>₹{item.price.toLocaleString("en-IN")}</span>
                        <div className="quantity-controls">
                          <button onClick={() => changeQuantity(item.id, -1)}><Minus size={14} /></button>
                          <span>{item.quantity}</span>
                          <button onClick={() => changeQuantity(item.id, 1)}><Plus size={14} /></button>
                          <button className="remove-item" onClick={() => changeQuantity(item.id, -item.quantity)}><Trash2 size={15} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-total"><span>Total</span><strong>₹{cartTotal.toLocaleString("en-IN")}</strong></div>
                <button className="checkout-button" onClick={() => alert("Checkout will be connected in our next milestone!")}>Proceed to checkout →</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* WISHLIST PANEL */}
      {wishlistOpen && (
        <div className="overlay" onClick={() => setWishlistOpen(false)}>
          <div className="side-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header"><h2>Your Wishlist ({wishlist.length})</h2><button onClick={() => setWishlistOpen(false)}><X /></button></div>
            {wishlist.length === 0 ? <p className="empty-message">Save the handmade pieces you love here. ♡</p> : (
              <div className="panel-items">
                {wishlist.map((item) => (
                  <div className="panel-item" key={item.id}>
                    <img src={item.image} alt={item.name} />
                    <div className="panel-item-info"><strong>{item.name}</strong><span>₹{item.price.toLocaleString("en-IN")}</span>
                      <button className="add-cart-button" onClick={() => { addToCart(item); setWishlistOpen(false); setCartOpen(true); }}>Add to cart</button>
                      <button className="remove-wishlist" onClick={() => toggleWishlist(item)}>Remove ♡</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
        </div>
  </BrowserRouter>
  );
}

export default App;
