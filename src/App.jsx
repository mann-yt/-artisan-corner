
import {
  Search,
  ShoppingBag,
  Heart,
  ArrowRight,
  Menu,
  Sparkles,
  Star,
  Leaf,
  Gift,
} from "lucide-react";
import "./App.css";

const categories = [
  { name: "Home & Living", image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=600&q=80" },
  { name: "Jewelry", image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=600&q=80" },
  { name: "Art & Prints", image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=600&q=80" },
  { name: "Accessories", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80" },
];

const products = [
  {
    id: 1,
    name: "Handcrafted Ceramic Vase",
    seller: "Clay & Soul Studio",
    price: 1299,
    image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=85",
    tag: "Bestseller",
  },
  {
    id: 2,
    name: "Minimal Gold Earrings",
    seller: "Little Gold Atelier",
    price: 899,
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
    tag: "Handmade",
  },
  {
    id: 3,
    name: "Botanical Art Print",
    seller: "Paper & Petals",
    price: 649,
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=85",
    tag: "New",
  },
  {
    id: 4,
    name: "Woven Everyday Tote",
    seller: "The Woven Nest",
    price: 1599,
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85",
    tag: "Popular",
  },
];

function App() {
  return (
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
          <button aria-label="Search"><Search /></button>
          <button aria-label="Wishlist"><Heart /></button>
          <button aria-label="Shopping bag"><ShoppingBag /></button>
          <button className="menu-button" aria-label="Menu"><Menu /></button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Leaf size={15} /> A MARKETPLACE WITH SOUL</div>
            <h1>Little things.<br /><em>Big feelings.</em></h1>
            <p>
              Discover thoughtfully handmade treasures from independent
              artists and makers who put a little piece of themselves into everything.
            </p>
            <a className="primary-button" href="#products">
              Explore the collection <ArrowRight size={17} />
            </a>
            <div className="hero-note">
              <span className="note-stars">★★★★★</span>
              <span>Loved by people who love meaningful things</span>
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=90"
              alt="Beautiful handmade pottery and artisan objects"
            />
            <div className="floating-card">
              <span className="floating-icon"><Gift size={20} /></span>
              <div>
                <strong>Made, not manufactured.</strong>
                <small>Every piece tells a story.</small>
              </div>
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
            <div>
              <span className="eyebrow">FIND YOUR KIND OF BEAUTIFUL</span>
              <h2>Explore the little things</h2>
            </div>
            <a href="#products" className="text-link">View everything <ArrowRight size={16} /></a>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <a className="category-card" href="#products" key={category.name}>
                <img src={category.image} alt={category.name} />
                <span>{category.name}<ArrowRight size={15} /></span>
              </a>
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
            <a href="#products" className="text-link">Shop all <ArrowRight size={16} /></a>
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <img src={product.image} alt={product.name} />
                  <span className="product-tag">{product.tag}</span>
                  <button className="wishlist" aria-label={`Wishlist ${product.name}`}>
                    <Heart size={18} />
                  </button>
                </div>
                <div className="product-info">
                  <span className="seller">{product.seller}</span>
                  <h3>{product.name}</h3>
                  <div className="product-bottom">
                    <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                    <span className="rating"><Star size={13} fill="currentColor" /> 4.9</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="maker-banner" id="makers">
          <div className="maker-copy">
            <span className="eyebrow">FOR THE HANDS THAT CREATE</span>
            <h2>Your hands.<br /><em>Your story.</em></h2>
            <p>Have something beautiful to share with the world? Your little workshop deserves a big stage.</p>
            <a className="primary-button" href="#story">Become a maker <ArrowRight size={17} /></a>
          </div>
          <img
            src="https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1000&q=85"
            alt="Artist working on handmade creations"
          />
        </section>

        <section className="newsletter" id="story">
          <span className="eyebrow">A LITTLE LOVE IN YOUR INBOX</span>
          <h2>Good things are being made.</h2>
          <p>Get first dibs on lovely finds, maker stories, and little surprises.</p>
          <form onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Your email address" aria-label="Email address" />
            <button type="submit">Count me in <ArrowRight size={16} /></button>
          </form>
          <small>No spam. Just handmade happiness.</small>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#">
          artisan<span>’</span>s corner
          <small>THE ART OF HANDMADE</small>
        </a>
        <p>Made for the love of little things. © 2026 Artisan's Corner.</p>
      </footer>
    </div>
  );
}

export default App;
