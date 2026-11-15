
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingBag, Star, Minus, Plus } from "lucide-react";

export default function ProductDetails({
  products,
  addToCart,
  toggleWishlist,
  isWishlisted,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = products.find((item) => item.id === Number(id));
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="product-detail-page">
        <h2>Product not found</h2>
        <button onClick={() => navigate("/")}>Back to shop</button>
      </div>
    );
  }

  return (
    <section className="product-detail-page">
      <button className="back-button" onClick={() => navigate("/")}>
        <ArrowLeft size={18} /> Back to shop
      </button>

      <div className="product-detail-layout">
        <div className="product-detail-image">
          <img src={product.image} alt={product.name} />
          <span>{product.tag}</span>
        </div>

        <div className="product-detail-info">
          <p className="seller">{product.seller}</p>

          <h1>{product.name}</h1>

          <div className="detail-rating">
            <Star size={16} fill="currentColor" />
            <span>4.9</span>
            <span> · Handmade with love</span>
          </div>

          <h2 className="detail-price">
            ₹{product.price.toLocaleString("en-IN")}
          </h2>

          <p className="detail-description">
            A thoughtfully handcrafted piece made with care and creativity.
            Every detail reflects the passion of independent artisans.
            Bring something unique and beautiful into your everyday life.
          </p>

          <div className="detail-features">
            <p>✓ Handmade by independent artisans</p>
            <p>✓ Carefully crafted with attention to detail</p>
            <p>✓ A unique piece, made with love</p>
          </div>

          <div className="detail-quantity">
            <span>Quantity</span>

            <div className="quantity-controls">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>

              <span>{quantity}</span>

              <button
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          <button
            className="detail-add-cart"
            onClick={() => {
              for (let i = 0; i < quantity; i++) {
                addToCart(product);
              }
            }}
          >
            Add to cart <ShoppingBag size={18} />
          </button>

          <button
            className={`detail-wishlist ${
              isWishlisted(product.id) ? "active" : ""
            }`}
            onClick={() => toggleWishlist(product)}
          >
            <Heart
              size={18}
              fill={isWishlisted(product.id) ? "currentColor" : "none"}
            />
            {isWishlisted(product.id)
              ? "Remove from wishlist"
              : "Add to wishlist"}
          </button>

          <div className="seller-note">
            <strong>Meet the maker</strong>
            <p>{product.seller}</p>
            <p>Supporting small businesses and independent creativity.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
