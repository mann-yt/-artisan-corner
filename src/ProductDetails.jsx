
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Star,
  Minus,
  Plus,
} from "lucide-react";

import {
  getProductReviews,
  saveReview,
  getAverageRating,
} from "./reviews";

export default function ProductDetails({
  products,
  addToCart,
  toggleWishlist,
  isWishlisted,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Load shared reviews from Supabase.
  useEffect(() => {
    let active = true;

    const loadReviews = async () => {
      setReviewsLoading(true);
      setReviewError("");

      try {
        const data = await getProductReviews(id);

        if (active) {
          setReviews(data);
        }
      } catch (error) {
        if (active) {
          setReviewError(error.message);
        }
      } finally {
        if (active) {
          setReviewsLoading(false);
        }
      }
    };

    loadReviews();

    return () => {
      active = false;
    };
  }, [id]);

  // Submit a review to Supabase.
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    if (!reviewName.trim() || !reviewComment.trim()) {
      alert("Please enter your name and review.");
      return;
    }

    setSubmitting(true);
    setReviewError("");

    try {
      const newReview = await saveReview(id, {
        name: reviewName,
        rating: reviewRating,
        comment: reviewComment,
      });

      setReviews((previous) => [
        newReview,
        ...previous,
      ]);
      window.dispatchEvent(
  new Event("artisan-reviews-updated")
);

      setReviewName("");
      setReviewRating(5);
      setReviewComment("");

      alert("Thank you! Your review has been published.");
    } catch (error) {
      setReviewError(error.message);
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!product) {
    return (
      <div className="product-detail-page">
        <h2>Product not found</h2>
        <button onClick={() => navigate("/")}>
          Back to shop
        </button>
      </div>
    );
  }

  const averageRating = getAverageRating(reviews);

  return (
    <section className="product-detail-page">
      <button
        className="back-button"
        onClick={() => navigate("/")}
      >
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
            <span>
              {reviews.length > 0
                ? averageRating
                : "New"}
            </span>
            <span> · {reviews.length} reviews</span>
          </div>

          <h2 className="detail-price">
            ₹{product.price.toLocaleString("en-IN")}
          </h2>

          <p className="detail-description">
            {product.description ||
              "A thoughtfully handcrafted piece made with care and creativity. Every detail reflects the passion of independent artisans."}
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
                onClick={() =>
                  setQuantity((q) => Math.max(1, q - 1))
                }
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
              fill={
                isWishlisted(product.id)
                  ? "currentColor"
                  : "none"
              }
            />
            {isWishlisted(product.id)
              ? "Remove from wishlist"
              : "Add to wishlist"}
          </button>

          <div className="seller-note">
            <strong>Meet the maker</strong>
            <p>{product.seller}</p>
            <p>
              Supporting small businesses and independent creativity.
            </p>
          </div>
        </div>
      </div>

      <div className="reviews-section">
        <h2>Customer Reviews</h2>

        <div className="review-summary">
          <span className="average-rating">
            ⭐ {reviews.length > 0 ? averageRating : "New"}
          </span>
          <span>{reviews.length} reviews</span>
        </div>

        <form
          className="review-form"
          onSubmit={handleReviewSubmit}
        >
          <h3>Write a Review</h3>
          <p className="review-verification-note">
            Reviews are available to signed-in customers who have completed a demo order for this product.
          </p>

          <label htmlFor="review-name">Your name</label>
          <input
            id="review-name"
            name="name"
            type="text"
            placeholder="Your name"
            value={reviewName}
            onChange={(e) => setReviewName(e.target.value)}
            required
          />

          <label htmlFor="review-rating">Your Rating</label>

          <select
            id="review-rating"
            name="rating"
            value={reviewRating}
            onChange={(e) =>
              setReviewRating(Number(e.target.value))
            }
          >
            <option value={5}>⭐⭐⭐⭐⭐ - Excellent</option>
            <option value={4}>⭐⭐⭐⭐ - Very Good</option>
            <option value={3}>⭐⭐⭐ - Good</option>
            <option value={2}>⭐⭐ - Fair</option>
            <option value={1}>⭐ - Poor</option>
          </select>

          <label htmlFor="review-comment">Your review</label>
          <textarea
            id="review-comment"
            name="comment"
            placeholder="Share your experience with this product..."
            value={reviewComment}
            onChange={(e) =>
              setReviewComment(e.target.value)
            }
            rows={4}
            required
          />

          <button
            type="submit"
            className="review-submit-button"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>

        {reviewsLoading && (
          <p className="empty-message">
            Loading customer reviews...
          </p>
        )}

        {reviewError && (
          <p className="empty-message">
            {reviewError}
          </p>
        )}

        <div className="review-list">
          {!reviewsLoading && reviews.length === 0 ? (
            <p className="empty-message">
              No reviews yet. Be the first to review this product!
            </p>
          ) : (
            reviews.map((review) => (
              <div className="review-card" key={review.id}>
                <div className="review-card-header">
                  <strong>{review.name}</strong>
                  <span>⭐ {review.rating}/5</span>
                </div>

                <p>{review.comment}</p>
                <small>{review.date}</small>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
