import Account from "./Account";
import ProtectedRoute from "./ProtectedRoute";
import Auth from "./Auth";
import PasswordReset from "./PasswordReset";
import MakerDashboard from "./MakerDashboard";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import ProductDetails from "./ProductDetails";
import { useState, useEffect, useMemo } from "react";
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
  Plus,
  Minus,
  Trash2,
  X,
  User,
  LogOut,
} from "lucide-react";
import "./App.css";
import { supabase } from "./supabase";

const categories = [
  {
    name: "Home & Living",
    image:
      "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Jewelry",
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Art & Prints",
    image:
      "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Accessories",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80",
  },
];

// Demo products remain available alongside products published by makers.
const products = [
  {
    id: 1,
    name: "Handcrafted Ceramic Vase",
    seller: "Clay & Soul Studio",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=85",
    tag: "Bestseller",
    category: "Home & Living",
  },
  {
    id: 2,
    name: "Minimal Gold Earrings",
    seller: "Little Gold Atelier",
    price: 899,
    image:
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
    tag: "Handmade",
    category: "Jewelry",
  },
  {
    id: 3,
    name: "Botanical Art Print",
    seller: "Paper & Petals",
    price: 649,
    image:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=85",
    tag: "New",
    category: "Art & Prints",
  },
  {
    id: 4,
    name: "Woven Everyday Tote",
    seller: "The Woven Nest",
    price: 1599,
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85",
    tag: "Popular",
    category: "Accessories",
  },
];

const readStoredArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

function App() {
  // Main app state.
  const [cart, setCart] = useState(() => readStoredArray("artisan-cart"));
  const [wishlist, setWishlist] = useState(() =>
    readStoredArray("artisan-wishlist")
  );
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [databaseProducts, setDatabaseProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [productRatings, setProductRatings] = useState({});

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  // Keep the signed-in user synchronized with Supabase Auth.
  useEffect(() => {
    let isMounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setUser(session?.user ?? null);
        setAuthLoading(false);
      }
    });

    supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (isMounted) {
          if (!error) {
            setUser(data.user ?? null);
          }
          setAuthLoading(false);
        }
      })
      .catch((error) => {
        console.error("Unable to check login status:", error);
        if (isMounted) setAuthLoading(false);
      });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Log out the current user.
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    alert("You have been logged out.");
  };

  // Load published products from Supabase.
  useEffect(() => {
    let isMounted = true;

    const loadPublishedProducts = async () => {
      setProductsLoading(true);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error("Unable to load products:", error.message);
        setProductsError(error.message);
        setProductsLoading(false);
        return;
      }

      const formattedProducts = (data || []).map((item) => ({
        id: item.id,
        name: item.name,
        seller: item.maker_name || "Independent Maker",
        price: Number(item.price),
        image:
          item.image_url ||
          "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=800&q=85",
        tag: "Handmade",
        category: item.category,
        description: item.description || "",
        stock_quantity: Number(item.stock_quantity ?? 10),
        isDemoProduct: false,
      }));

      setDatabaseProducts(formattedProducts);
      setProductsError("");
      setProductsLoading(false);
    };

    loadPublishedProducts();
    window.addEventListener("artisan-products-updated", loadPublishedProducts);

    return () => {
      isMounted = false;
      window.removeEventListener(
        "artisan-products-updated",
        loadPublishedProducts
      );
    };
  }, []);

  // Load review scores so product cards show their average rating.
  useEffect(() => {
    let isMounted = true;

    const loadProductRatings = async () => {
      const { data, error } = await supabase
        .from("product_reviews")
        .select("product_id, rating");

      if (error) {
        console.error("Unable to load product ratings:", error.message);
        return;
      }

      const grouped = {};
      (data || []).forEach((review) => {
        const productId = String(review.product_id);

        if (!grouped[productId]) {
          grouped[productId] = { total: 0, count: 0 };
        }

        grouped[productId].total += Number(review.rating);
        grouped[productId].count += 1;
      });

      const ratings = {};
      Object.entries(grouped).forEach(([productId, values]) => {
        ratings[productId] = {
          average: (values.total / values.count).toFixed(1),
          count: values.count,
        };
      });

      if (isMounted) setProductRatings(ratings);
    };

    loadProductRatings();
    window.addEventListener("artisan-reviews-updated", loadProductRatings);

    return () => {
      isMounted = false;
      window.removeEventListener(
        "artisan-reviews-updated",
        loadProductRatings
      );
    };
  }, []);

  // Save the cart in this browser.
  useEffect(() => {
    localStorage.setItem("artisan-cart", JSON.stringify(cart));
  }, [cart]);

  // Guest wishlists are stored locally. Signed-in wishlists are stored in Supabase.
  useEffect(() => {
    if (!authLoading && !user) {
      localStorage.setItem("artisan-wishlist", JSON.stringify(wishlist));
    }
  }, [wishlist, user, authLoading]);

  // Combine database products with demo products, without duplicate names.
  // Memoizing keeps this array stable until the Supabase catalogue changes,
  // so effects that depend on it do not reload the wishlist on every render.
  const allProducts = useMemo(() => {
    const databaseProductNames = new Set(
      databaseProducts.map((product) => product.name.trim().toLowerCase())
    );

    const fallbackProducts = products
      .filter(
        (product) =>
          !databaseProductNames.has(product.name.trim().toLowerCase())
      )
      .map((product) => ({ ...product, isDemoProduct: true }));

    return [...databaseProducts, ...fallbackProducts];
  }, [databaseProducts]);

  // Load the current user's wishlist from Supabase (or the guest wishlist locally).
  useEffect(() => {
    if (authLoading) return undefined;

    let isMounted = true;

    const loadWishlist = async () => {
      if (!user) {
        setWishlist(readStoredArray("artisan-wishlist"));
        return;
      }

      const { data, error } = await supabase
        .from("wishlists")
        .select("product_id")
        .eq("user_id", user.id);

      if (error) {
        console.error("Wishlist loading failed:", error.message);
        return;
      }

      const savedIds = new Set(
        (data || []).map((item) => String(item.product_id))
      );
      const savedProducts = allProducts.filter((product) =>
        savedIds.has(String(product.id))
      );

      if (isMounted) setWishlist(savedProducts);
    };

    loadWishlist();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading, allProducts]);

  // Add a product to the cart, or increase its quantity if already present.
  const addToCart = (product) => {
    setCart((previous) => {
      const existing = previous.find(
        (item) => String(item.id) === String(product.id)
      );

      if (existing) {
        return previous.map((item) =>
          String(item.id) === String(product.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });
  };

  // Change quantity or remove the item when its quantity reaches zero.
  const changeQuantity = (id, amount) => {
    setCart((previous) =>
      previous
        .map((item) =>
          String(item.id) === String(id)
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Add/remove a wishlist item. Signed-in users sync with the database.
  const toggleWishlist = async (product) => {
    const productId = String(product.id);
    const exists = wishlist.some(
      (item) => String(item.id) === productId
    );

    if (!user) {
      setWishlist((previous) =>
        previous.some((item) => String(item.id) === productId)
          ? previous.filter((item) => String(item.id) !== productId)
          : [...previous, product]
      );
      return;
    }

    if (exists) {
      const { error } = await supabase
        .from("wishlists")
        .delete()
        .eq("user_id", user.id)
        .eq("product_id", productId);

      if (error) {
        alert(error.message);
        return;
      }

      setWishlist((previous) =>
        previous.filter((item) => String(item.id) !== productId)
      );
    } else {
      const { error } = await supabase.from("wishlists").insert({
        user_id: user.id,
        product_id: productId,
      });

      if (error) {
        alert(error.message);
        return;
      }

      setWishlist((previous) => {
        if (previous.some((item) => String(item.id) === productId)) {
          return previous;
        }
        return [...previous, product];
      });
    }
  };

  // Create an order using server-side product prices and inventory.
  // Payment is simulated for coursework only; no real charge is collected.
  const handleCheckout = async (event) => {
    event.preventDefault();
    setCheckoutError("");

    if (!user) {
      setCheckoutError("Please sign in before placing an order.");
      return;
    }

    if (cart.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (cart.some((item) => !uuidPattern.test(String(item.id)))) {
      setCheckoutError(
        "The sample catalogue items are for preview only. Remove them and check out with products published by a maker."
      );
      return;
    }

    const formData = new FormData(event.currentTarget);
    const shippingAddress = {
      full_name: String(formData.get("full_name") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      address_line1: String(formData.get("address_line1") || "").trim(),
      city: String(formData.get("city") || "").trim(),
      state: String(formData.get("state") || "").trim(),
      postal_code: String(formData.get("postal_code") || "").trim(),
    };

    setCheckoutLoading(true);
    try {
      const { data: orderId, error: orderError } = await supabase.rpc(
        "place_demo_order",
        {
          p_shipping_address: shippingAddress,
          p_items: cart.map((item) => ({
            product_id: String(item.id),
            quantity: Number(item.quantity),
          })),
        }
      );

      if (orderError) throw orderError;
      if (!orderId) throw new Error("The order could not be created.");

      const { error: paymentError } = await supabase.rpc(
        "confirm_demo_payment",
        { p_order_id: orderId }
      );

      if (paymentError) {
        await supabase.rpc("cancel_demo_order", { p_order_id: orderId });
        throw paymentError;
      }

      setCart([]);
      window.dispatchEvent(new Event("artisan-products-updated"));
      setCheckoutOpen(false);
      setCartOpen(false);
      alert(
        `Demo checkout completed. Order ID: ${orderId}. No real payment was collected.`
      );
    } catch (error) {
      console.error("Checkout failed:", error);
      setCheckoutError(error.message || "Checkout failed. Please try again.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const isWishlisted = (id) =>
    wishlist.some((item) => String(item.id) === String(id));

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const visibleProducts = allProducts.filter((product) => {
    const searchText = search.toLowerCase();
    const matchesSearch =
      product.name.toLowerCase().includes(searchText) ||
      product.seller.toLowerCase().includes(searchText);
    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <BrowserRouter>
      <div className="store">
        <div className="announcement">
          <Sparkles size={14} />
          <span>Made with love, crafted by hand.</span>
          <span className="announcement-extra">
            Discover independent creators →
          </span>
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
            <Link to="/maker-dashboard">Maker Dashboard</Link>
            {user ? (
              <>
                <Link to="/account" className="nav-user">
                  <User size={16} />
                  {user.user_metadata?.full_name || user.email}
                </Link>
                <button className="nav-logout" onClick={handleLogout}>
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <Link to="/auth">Sign In</Link>
            )}
          </nav>

          <div className="nav-actions">
            <button
              aria-label="Search"
              onClick={() =>
                document.getElementById("product-search")?.focus()
              }
            >
              <Search />
            </button>
            <button
              aria-label="Wishlist"
              onClick={() => setWishlistOpen(true)}
            >
              <Heart />
              {wishlist.length > 0 && (
                <span className="nav-count">{wishlist.length}</span>
              )}
            </button>
            <button aria-label="Shopping bag" onClick={() => setCartOpen(true)}>
              <ShoppingBag />
              {cartCount > 0 && (
                <span className="nav-count">{cartCount}</span>
              )}
            </button>
            <button className="menu-button" aria-label="Menu">
              <Menu />
            </button>
          </div>
        </header>

        <Routes>
          <Route
            path="/"
            element={
              <main>
                <section className="hero">
                  <div className="hero-copy">
                    <div className="eyebrow">
                      <Leaf size={15} /> A MARKETPLACE WITH SOUL
                    </div>
                    <h1>
                      Little things.
                      <br />
                      <em>Big feelings.</em>
                    </h1>
                    <p>
                      Discover thoughtfully handmade treasures from independent
                      artists and makers who put a little piece of themselves
                      into everything.
                    </p>
                    <a className="primary-button" href="#products">
                      Explore the collection <ArrowRight size={17} />
                    </a>
                    <div className="hero-note">
                      <span className="note-stars">★★★★★</span>
                      <span>
                        Loved by people who love meaningful things
                      </span>
                    </div>
                  </div>

                  <div className="hero-image">
                    <img
                      src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=90"
                      alt="Beautiful handmade pottery and artisan objects"
                    />
                    <div className="floating-card">
                      <span className="floating-icon">
                        <Gift size={20} />
                      </span>
                      <div>
                        <strong>Made, not manufactured.</strong>
                        <small>Every piece tells a story.</small>
                      </div>
                    </div>
                    <div className="hero-image-label">
                      Objects with a little more meaning.
                    </div>
                  </div>
                </section>

                <section className="trust-strip">
                  <div>
                    <Leaf /> Thoughtfully handmade
                  </div>
                  <div>
                    <Heart /> Independent creators
                  </div>
                  <div>
                    <Sparkles /> One-of-a-kind finds
                  </div>
                </section>

                <section className="section" id="categories">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">
                        FIND YOUR KIND OF BEAUTIFUL
                      </span>
                      <h2>Explore the little things</h2>
                    </div>
                    <a href="#products" className="text-link">
                      View everything <ArrowRight size={16} />
                    </a>
                  </div>

                  <div className="category-grid">
                    {categories.map((item) => (
                      <button
                        className="category-card"
                        key={item.name}
                        onClick={() => {
                          setCategory(item.name);
                          document
                            .getElementById("products")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        <img src={item.image} alt={item.name} />
                        <span>
                          {item.name}
                          <ArrowRight size={15} />
                        </span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="section products-section" id="products">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">
                        MADE BY HAND, PICKED WITH HEART
                      </span>
                      <h2>Pieces worth keeping</h2>
                      <p className="section-description">
                        Small-batch creations. Big-time character.
                      </p>
                    </div>
                    <a
                      href="#products"
                      className="text-link"
                      onClick={() => setCategory("All")}
                    >
                      Shop all <ArrowRight size={16} />
                    </a>
                  </div>

                  <div className="shop-controls">
                    <div className="search-box">
                      <Search size={18} />
                      <input
                        id="product-search"
                        name="search"
                        aria-label="Search handmade products"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search handmade products..."
                      />
                    </div>
                    <select
                      id="product-category"
                      name="category"
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                      aria-label="Filter category"
                    >
                      <option value="All">All categories</option>
                      {categories.map((item) => (
                        <option key={item.name} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {productsLoading && (
                    <p className="empty-message">
                      Loading handmade treasures...
                    </p>
                  )}

                  {productsError && (
                    <p className="empty-message">
                      Unable to load products: {productsError}
                    </p>
                  )}

                  <div className="product-grid">
                    {visibleProducts.map((product) => (
                      <article className="product-card" key={product.id}>
                        <div className="product-image">
                          <Link
                            to={`/product/${product.id}`}
                            className="product-details-link"
                          >
                            <img src={product.image} alt={product.name} />
                          </Link>
                          <span className="product-tag">{product.tag}</span>
                          <button
                            className={`wishlist ${
                              isWishlisted(product.id) ? "active" : ""
                            }`}
                            aria-label={`Wishlist ${product.name}`}
                            onClick={() => toggleWishlist(product)}
                          >
                            <Heart
                              size={18}
                              fill={
                                isWishlisted(product.id)
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          </button>
                        </div>

                        <div className="product-info">
                          <span className="seller">{product.seller}</span>
                          <h3>
                            <Link
                              to={`/product/${product.id}`}
                              className="product-title-link"
                            >
                              {product.name}
                            </Link>
                          </h3>
                          <div className="product-bottom">
                            <strong>
                              ₹{product.price.toLocaleString("en-IN")}
                            </strong>
                            <span className="rating">
                              <Star size={13} fill="currentColor" />
                              {productRatings[String(product.id)]?.count
                                ? productRatings[String(product.id)].average
                                : "New"}
                            </span>
                          </div>
                          <button
                            className="add-cart-button"
                            onClick={() => addToCart(product)}
                          >
                            Add to cart <ShoppingBag size={16} />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>

                  {visibleProducts.length === 0 && !productsLoading && (
                    <p className="empty-message">
                      No products found. Try another search.
                    </p>
                  )}
                </section>

                <section className="maker-banner" id="makers">
                  <div className="maker-copy">
                    <span className="eyebrow">
                      FOR THE HANDS THAT CREATE
                    </span>
                    <h2>
                      Your hands.
                      <br />
                      <em>Your story.</em>
                    </h2>
                    <p>
                      Have something beautiful to share with the world? Your
                      little workshop deserves a big stage.
                    </p>
                    <a className="primary-button" href="#story">
                      Become a maker <ArrowRight size={17} />
                    </a>
                  </div>
                  <img
                    src="https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1000&q=85"
                    alt="Artist working on handmade creations"
                  />
                </section>

                <section className="newsletter" id="story">
                  <span className="eyebrow">
                    A LITTLE LOVE IN YOUR INBOX
                  </span>
                  <h2>Good things are being made.</h2>
                  <p>
                    Get first dibs on lovely finds, maker stories, and little
                    surprises.
                  </p>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      alert("Thanks for joining Artisan's Corner!");
                    }}
                  >
                    <label className="visually-hidden" htmlFor="newsletter-email">Email address</label>
                    <input
                      id="newsletter-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Your email address"
                      aria-label="Email address"
                      required
                    />
                    <button type="submit">
                      Count me in <ArrowRight size={16} />
                    </button>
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
                products={allProducts}
                addToCart={addToCart}
                toggleWishlist={toggleWishlist}
                isWishlisted={isWishlisted}
              />
            }
          />

          <Route
            path="/maker-dashboard"
            element={
              <ProtectedRoute>
                <MakerDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/auth" element={<Auth />} />
          <Route path="/reset-password" element={<PasswordReset />} />

          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
        </Routes>

        <footer className="footer">
          <a className="brand" href="#">
            artisan<span>’</span>s corner
            <small>THE ART OF HANDMADE</small>
          </a>
          <p>Made for the love of little things. © 2026 Artisan's Corner.</p>
        </footer>

        {/* CART PANEL */}
        {cartOpen && (
          <div className="overlay" onClick={() => { setCartOpen(false); setCheckoutOpen(false); setCheckoutError(""); }}>
            <div className="side-panel" onClick={(event) => event.stopPropagation()}>
              <div className="panel-header">
                <h2>Your Shopping Bag ({cartCount})</h2>
                <button onClick={() => setCartOpen(false)}>
                  <X />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="empty-message">
                  Your bag is waiting for something lovely. ♡
                </p>
              ) : (
                <>
                  <div className="panel-items">
                    {cart.map((item) => (
                      <div className="panel-item" key={item.id}>
                        <img src={item.image} alt={item.name} />
                        <div className="panel-item-info">
                          <strong>{item.name}</strong>
                          <span>
                            ₹{item.price.toLocaleString("en-IN")}
                          </span>
                          <div className="quantity-controls">
                            <button onClick={() => changeQuantity(item.id, -1)}>
                              <Minus size={14} />
                            </button>
                            <span>{item.quantity}</span>
                            <button onClick={() => changeQuantity(item.id, 1)}>
                              <Plus size={14} />
                            </button>
                            <button
                              className="remove-item"
                              onClick={() =>
                                changeQuantity(item.id, -item.quantity)
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="cart-total">
                    <span>Total</span>
                    <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
                  </div>
                  {!checkoutOpen ? (
                    <button
                      className="checkout-button"
                      onClick={() => {
                        setCheckoutError("");
                        setCheckoutOpen(true);
                      }}
                    >
                      Proceed to checkout →
                    </button>
                  ) : (
                    <form className="checkout-form" onSubmit={handleCheckout}>
                      <h3>Delivery details</h3>
                      <p className="checkout-demo-note">
                        Demo sandbox checkout — no real payment or money transfer takes place.
                      </p>
                      {!user && (
                        <p className="checkout-error">
                          Please <Link to="/auth">sign in</Link> before checkout.
                        </p>
                      )}
                      <label className="visually-hidden" htmlFor="checkout-full-name">Full name</label>
                      <input
                        id="checkout-full-name"
                        name="full_name"
                        placeholder="Full name"
                        defaultValue={user?.user_metadata?.full_name || ""}
                        required
                        maxLength={100}
                      />
                      <label className="visually-hidden" htmlFor="checkout-phone">Phone number</label>
                      <input
                        id="checkout-phone"
                        name="phone"
                        type="tel"
                        placeholder="Phone number"
                        required
                        minLength={8}
                        maxLength={20}
                      />
                      <label className="visually-hidden" htmlFor="checkout-address">House / street / area</label>
                      <textarea
                        id="checkout-address"
                        name="address_line1"
                        placeholder="House / street / area"
                        required
                        maxLength={250}
                        rows={2}
                      />
                      <div className="checkout-form-grid">
                        <label className="visually-hidden" htmlFor="checkout-city">City</label>
                        <input id="checkout-city" name="city" placeholder="City" required maxLength={80} />
                        <label className="visually-hidden" htmlFor="checkout-state">State</label>
                        <input id="checkout-state" name="state" placeholder="State" required maxLength={80} />
                      </div>
                      <label className="visually-hidden" htmlFor="checkout-postal-code">PIN / postal code</label>
                      <input
                        id="checkout-postal-code"
                        name="postal_code"
                        placeholder="PIN / postal code"
                        required
                        minLength={4}
                        maxLength={10}
                      />
                      {checkoutError && (
                        <p className="checkout-error" role="alert">{checkoutError}</p>
                      )}
                      <button
                        className="checkout-button"
                        type="submit"
                        disabled={checkoutLoading || !user}
                      >
                        {checkoutLoading ? "Processing demo order..." : "Place demo order"}
                      </button>
                      <button
                        className="checkout-back-button"
                        type="button"
                        disabled={checkoutLoading}
                        onClick={() => {
                          setCheckoutOpen(false);
                          setCheckoutError("");
                        }}
                      >
                        Back to cart
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* WISHLIST PANEL */}
        {wishlistOpen && (
          <div className="overlay" onClick={() => setWishlistOpen(false)}>
            <div className="side-panel" onClick={(event) => event.stopPropagation()}>
              <div className="panel-header">
                <h2>Your Wishlist ({wishlist.length})</h2>
                <button onClick={() => setWishlistOpen(false)}>
                  <X />
                </button>
              </div>

              {wishlist.length === 0 ? (
                <p className="empty-message">
                  Save the handmade pieces you love here. ♡
                </p>
              ) : (
                <div className="panel-items">
                  {wishlist.map((item) => (
                    <div className="panel-item" key={item.id}>
                      <img src={item.image} alt={item.name} />
                      <div className="panel-item-info">
                        <strong>{item.name}</strong>
                        <span>
                          ₹{item.price.toLocaleString("en-IN")}
                        </span>
                        <button
                          className="add-cart-button"
                          onClick={() => {
                            addToCart(item);
                            setWishlistOpen(false);
                            setCartOpen(true);
                          }}
                        >
                          Add to cart
                        </button>
                        <button
                          className="remove-wishlist"
                          onClick={() => toggleWishlist(item)}
                        >
                          Remove ♡
                        </button>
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
