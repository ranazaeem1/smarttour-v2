"use client";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";

interface CancelBookingButtonProps {
  bookingId: string;
  onCancelled?: () => void;
}

export function CancelBookingButton({ bookingId, onCancelled }: CancelBookingButtonProps) {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { user } = useAuth();

  async function handleCancel() {
    setLoading(true);
    try {
      if (!user) throw new Error("Please log in again.");

      const { data, error } = await (supabase.from('bookings') as any)
        .update({ status: 'cancelled' })
        .eq('id', bookingId)
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("This booking can no longer be cancelled because the company has already accepted it.");
      
      alert("Booking cancelled successfully.");
      onCancelled?.();
    } catch (err: any) {
      alert(err.message || "Failed to cancel booking.");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  }

  if (showConfirm) {
    return (
      <div style={{ display: "flex", gap: 8, alignItems: "center", animation: "fadeIn 0.2s" }}>
        <span style={{ fontSize: 11, color: "var(--coral)", fontWeight: 600 }}>Sure?</span>
        <button 
          onClick={handleCancel}
          disabled={loading}
          style={{ 
            background: "var(--coral)", color: "#fff", border: "none", 
            padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: "pointer" 
          }}
        >
          {loading ? "..." : "Yes"}
        </button>
        <button 
          onClick={() => setShowConfirm(false)}
          style={{ 
            background: "rgba(255,255,255,0.1)", color: "#fff", border: "none", 
            padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer" 
          }}
        >
          No
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      className="btn btn-ghost !rounded-xl !border-rose-200 !bg-white !px-3.5 !py-1.5 !text-xs !font-bold !text-rose-500 transition-all hover:!border-rose-500 hover:!bg-rose-500 hover:!text-white hover:shadow-md hover:shadow-rose-500/20"
    >
      Cancel Booking
    </button>
  );
}
