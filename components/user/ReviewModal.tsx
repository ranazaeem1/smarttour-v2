"use client";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { createReview } from "@/lib/db";
import { AlertTriangle, ArrowRight, Sparkles, Star, X } from "lucide-react";

interface ReviewModalProps {
  bookingId: string;
  tourId: string;
  onClose: () => void;
}

export function ReviewModal({ bookingId, tourId, onClose }: ReviewModalProps) {
  const { profile } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    setLoading(true);
    setError(null);

    try {
      // Determine sentiment based on rating
      const sentiment = rating >= 4 ? "positive" : rating <= 2 ? "negative" : "neutral";

      const review = await createReview({
        tour_id: tourId,
        user_id: profile.id,
        booking_id: bookingId,
        rating,
        comment,
        sentiment,
      });

      if (review) {
        onClose();
        alert("Thank you for your review!");
      } else {
        throw new Error("Failed to submit review.");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="review-title">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl md:p-8">
        <div className="flex items-start justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-500">
              <Sparkles size={21} />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-600">Trip feedback</p>
              <h2 id="review-title" className="mt-1 text-2xl font-bold text-slate-950">Leave a Review</h2>
            </div>
          </div>
          <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950" aria-label="Close review modal"><X size={19} /></button>
        </div>

        {error && (
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
            <AlertTriangle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">How was your experience?</label>
            <div className="mt-4 flex justify-between gap-2">
              {[1, 2, 3, 4, 5].map(num => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  className={`flex h-12 flex-1 items-center justify-center rounded-2xl border transition-all ${rating >= num ? "border-amber-300 bg-amber-50 text-amber-500 shadow-sm" : "border-slate-200 bg-slate-50 text-slate-300 hover:border-amber-200 hover:text-amber-400"}`}
                  aria-label={`${num} star rating`}
                >
                  <Star size={22} className={rating >= num ? "fill-current" : ""} />
                </button>
              ))}
            </div>
            <p className="mt-3 text-center text-xs font-semibold uppercase tracking-widest text-amber-600">
              {rating === 5 ? "Amazing" : rating === 4 ? "Great" : rating === 3 ? "Good" : rating === 2 ? "Bad" : "Terrible"}
            </p>
          </div>

          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Your Feedback</label>
            <textarea
              required
              rows={4}
              placeholder="Tell us about the tour, guide, and destinations..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              className="mt-3 min-h-32 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium leading-relaxed text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-400/20"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button type="button" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 text-[10px] font-semibold uppercase tracking-widest text-slate-600 transition-colors hover:bg-slate-50" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 text-[10px] font-semibold uppercase tracking-widest text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60" disabled={loading}>
              {loading ? <span className="loading-spinner h-4 w-4 border-white" /> : <><span>Submit Review</span><ArrowRight size={15} /></>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
