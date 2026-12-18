"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Trash2, BadgeCheck } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";

interface ReviewItem {
  _id: string;
  user: string;
  userName: string;
  rating: number;
  comment: string;
  verifiedPurchase?: boolean;
  createdAt: string;
}

interface ProductReviewsProps {
  productId: string;
  onSummaryChange?: (summary: { rating: number; numReviews: number }) => void;
}

export function StarDisplay({
  rating,
  size = "sm",
}: {
  rating: number;
  size?: "sm" | "md";
}) {
  const iconClass = size === "md" ? "w-5 h-5" : "w-3.5 h-3.5";
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconClass} ${
            star <= Math.round(rating)
              ? "fill-prestige-gold text-prestige-gold"
              : "text-outline-variant"
          }`}
        />
      ))}
    </span>
  );
}

export default function ProductReviews({ productId, onSummaryChange }: ProductReviewsProps) {
  const { userInfo } = useAuth();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [numReviews, setNumReviews] = useState(0);
  const [loading, setLoading] = useState(true);

  const [myRating, setMyRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    const loadReviews = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/products/${productId}/reviews`);
        if (!active) return;
        const list = Array.isArray(data.reviews) ? data.reviews : [];
        setReviews(list);
        setAvgRating(data.rating || 0);
        setNumReviews(data.numReviews || 0);
        onSummaryChange?.({ rating: data.rating || 0, numReviews: data.numReviews || 0 });
      } catch {
        // Leave empty state gracefully
      } finally {
        if (active) setLoading(false);
      }
    };
    loadReviews();
    return () => {
      active = false;
    };
  }, [productId, onSummaryChange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (myRating < 1 || myRating > 5) {
      setFeedback({ type: "error", text: "Please select a star rating (1 to 5)." });
      return;
    }
    if (comment.trim().length < 3) {
      setFeedback({ type: "error", text: "Please write a short comment (at least 3 characters)." });
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await api.post(`/products/${productId}/reviews`, {
        rating: myRating,
        comment: comment.trim(),
      });

      const saved: ReviewItem = data.review;
      setReviews((prev) => {
        const filtered = prev.filter((r) => r._id !== saved._id && r.user !== saved.user);
        return [saved, ...filtered];
      });
      setAvgRating(data.rating || 0);
      setNumReviews(data.numReviews || 0);
      onSummaryChange?.({ rating: data.rating || 0, numReviews: data.numReviews || 0 });
      setMyRating(0);
      setComment("");
      setFeedback({ type: "success", text: "Thank you! Your review has been posted." });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not submit review. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    try {
      const { data } = await api.delete(`/products/${productId}/reviews/${reviewId}`);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      setAvgRating(data.rating || 0);
      setNumReviews(data.numReviews || 0);
      onSummaryChange?.({ rating: data.rating || 0, numReviews: data.numReviews || 0 });
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not delete review.",
      });
    }
  };

  return (
    <section id="reviews" className="mt-16 pt-12 border-t border-outline-variant/35 scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-headline-md text-2xl font-semibold text-deep-navy">
            Customer Reviews
          </h2>
          <div className="flex items-center gap-2.5 mt-2">
            <StarDisplay rating={avgRating} size="md" />
            <span className="text-sm font-semibold text-deep-navy">
              {numReviews > 0 ? `${avgRating.toFixed(1)} out of 5` : "No ratings yet"}
            </span>
            <span className="text-sm text-outline">
              ({numReviews} {numReviews === 1 ? "review" : "reviews"})
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Write a Review */}
        <div className="bg-white border border-outline-variant/40 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-deep-navy mb-3">
            Rate &amp; Review This Product
          </h3>

          {!userInfo ? (
            <div className="space-y-3 text-sm text-on-surface-variant">
              <p>Sign in with your account to give a star rating and share a comment.</p>
              <Link
                href={`/login?redirect=${encodeURIComponent(`/product/${productId}#reviews`)}`}
                className="inline-block bg-deep-navy text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-deep-navy/90 transition-colors"
              >
                Sign In to Review
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-xs font-medium text-on-surface-variant mb-2">Your Rating</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || myRating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setMyRating(star)}
                        className="p-0.5 transition-transform hover:scale-110"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`w-6 h-6 ${
                            active
                              ? "fill-prestige-gold text-prestige-gold"
                              : "text-outline-variant"
                          }`}
                        />
                      </button>
                    );
                  })}
                  {myRating > 0 && (
                    <span className="text-xs font-semibold text-deep-navy ml-2">
                      {myRating}/5
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="review-comment" className="block text-xs font-medium text-on-surface-variant mb-1.5">
                  Your Comment
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  maxLength={1000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how this digital product worked for you..."
                  className="w-full px-3 py-2 border border-outline-variant/60 rounded-lg text-sm text-on-surface focus:outline-none focus:border-deep-navy"
                />
              </div>

              {feedback && (
                <p
                  className={`text-xs rounded-md px-3 py-2 border ${
                    feedback.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-red-50 border-red-200 text-error"
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-deep-navy text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-deep-navy/90 transition-colors disabled:opacity-60"
              >
                {submitting ? "Posting..." : "Post Review"}
              </button>
            </form>
          )}
        </div>

        {/* Review List */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2].map((n) => (
                <div key={n} className="bg-white border border-outline-variant/30 rounded-xl p-5 space-y-2">
                  <div className="h-4 w-32 bg-surface-container rounded" />
                  <div className="h-4 w-full bg-surface-container rounded" />
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white border border-outline-variant/35 rounded-xl p-10 text-center">
              <p className="text-sm font-semibold text-deep-navy mb-1">No reviews yet</p>
              <p className="text-xs text-outline">
                Be the first to rate this product and help other shoppers.
              </p>
            </div>
          ) : (
            reviews.map((review) => {
              const canDelete =
                userInfo && (userInfo.role === "ADMIN" || userInfo._id === review.user);
              return (
                <article
                  key={review._id}
                  className="bg-white border border-outline-variant/35 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-deep-navy">
                          {review.userName}
                        </span>
                        {review.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <BadgeCheck className="w-3 h-3" />
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <StarDisplay rating={review.rating} />
                        <span className="text-xs text-outline">
                          {new Date(review.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        onClick={() => handleDelete(review._id)}
                        className="p-1.5 text-outline hover:text-error rounded-md hover:bg-red-50 transition-colors"
                        title="Delete review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed whitespace-pre-line">
                    {review.comment}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
