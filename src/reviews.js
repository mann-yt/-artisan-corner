
import { supabase } from "./supabase";

// Convert a database review into the format used by the UI.
const formatReview = (item) => ({
  id: item.id,
  name: item.name,
  rating: item.rating,
  comment: item.comment,
  date: new Date(item.created_at).toLocaleDateString("en-IN"),
});

// Fetch shared reviews for one product.
export const getProductReviews = async (productId) => {
  const { data, error } = await supabase
    .from("product_reviews")
    .select("id, name, rating, comment, created_at")
    .eq("product_id", String(productId))
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(formatReview);
};

// Submit a review as the currently logged-in user.
export const saveReview = async (productId, review) => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error("Please sign in to submit a review.");
  }

  const { data, error } = await supabase
    .from("product_reviews")
    .insert({
      product_id: String(productId),
      user_id: user.id,
      name: review.name.trim(),
      rating: Number(review.rating),
      comment: review.comment.trim(),
    })
    .select("id, name, rating, comment, created_at")
    .single();

  if (error) throw error;

  return formatReview(data);
};

// Calculate the average from an already-loaded review list.
export const getAverageRating = (reviews) => {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return "0.0";
  }

  const total = reviews.reduce(
    (sum, review) => sum + Number(review.rating),
    0
  );

  return (total / reviews.length).toFixed(1);
};
