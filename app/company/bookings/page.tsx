"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { StartChatButton } from "@/components/shared/StartChatButton";
import { fetchCompanyByOwner, updateBookingStatus } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { formatPKR } from "@/lib/data";
import { Calendar, Check, ClipboardList, CreditCard, MapPin, Search, Trash2, User, Users, Wallet, X } from "lucide-react";
import CopyableField from "@/components/shared/CopyableField";

interface CompanyBooking {
  id: string;
  tour_id: string;
  user_id: string;
  travel_date: string;
  group_size: number;
  total_price: number;
  status: string;
  payment_status: string;
  profiles?: { full_name: string; phone: string } | null;
  tours?: { title: string; destination: string } | null;
}

function StatCard({ label, value, icon: Icon, tone }: { label: string; value: React.ReactNode; icon: any; tone: string }) {
  return (
    <div className="bg-white border border-slate-200 p-6 rounded-2xl hover:shadow-xl transition-all relative overflow-hidden">
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${tone}`}>
        <Icon size={20} />
      </div>
      <span className={`absolute top-5 right-5 h-2 w-2 rounded-full ${tone.includes("emerald") ? "bg-emerald-500" : tone.includes("amber") ? "bg-amber-500" : tone.includes("rose") ? "bg-rose-500" : "bg-slate-900"}`} />
      <p className="mt-7 text-3xl font-semibold text-slate-950">{value}</p>
      <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">{label}</p>
    </div>
  );
}

function DetailTile({ icon: Icon, label, value }: { icon: any; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 min-w-0">
      <Icon size={15} className="text-emerald-500 mb-3" />
      <p className="text-[9px] font-medium uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800 truncate" title={typeof value === "string" ? value : undefined}>{value}</p>
    </div>
  );
}

function statusClass(status: string) {
  if (status === "confirmed" || status === "completed") return "bg-emerald-50 text-emerald-600 border-emerald-200";
  if (status === "pending") return "bg-amber-50 text-amber-600 border-amber-200";
  if (status === "cancelled") return "bg-rose-50 text-rose-500 border-rose-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
}

export default function CompanyBookingsPage() {
  const { profile, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<CompanyBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function load() {
    if (!profile?.id) return;
    setLoading(true);
    try {
      const company = await fetchCompanyByOwner(profile.id);
      if (!company) return;
      const { data, error } = await supabase
        .from("bookings")
        .select("*, profiles:user_id (full_name, phone), tours:tour_id (title, destination)")
        .eq("company_id", company.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setBookings(data || []);
    } catch (err) {
      console.error("Failed to load company bookings:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authLoading) load();
  }, [profile, authLoading]);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const result = await updateBookingStatus(id, status as any);
      if (result) {
        load();
      } else {
        alert("Booking status could not be changed. It may already have been updated.");
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this booking permanently? This action cannot be undone.")) return;

    setDeletingId(id);
    try {
      const { data, error } = await (supabase.from("bookings") as any)
        .delete()
        .eq("id", id)
        .select("id")
        .maybeSingle();

      if (error) throw new Error(error.message || "The database rejected this delete request.");
      if (!data) throw new Error("This booking could not be deleted. Apply the company booking-delete database policy first.");
      setBookings(current => current.filter(booking => booking.id !== id));
    } catch (err: any) {
      console.error("Booking delete error:", err instanceof Error ? err.message : err);
      alert(err.message || "Booking could not be deleted.");
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = useMemo(
    () =>
      bookings.filter(booking => {
        const text = `${booking.profiles?.full_name || ""} ${booking.tours?.title || ""} ${booking.tours?.destination || ""}`.toLowerCase();
        return (filter === "all" || booking.status === filter) && text.includes(search.toLowerCase());
      }),
    [bookings, filter, search]
  );

  const revenue = bookings.reduce((sum, booking) => sum + (booking.total_price || 0), 0);

  if (loading || authLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="loading-spinner h-12 w-12" />
        <p className="text-slate-500 font-medium uppercase tracking-widest text-[10px]">Loading bookings...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade space-y-8 pb-20" role="main">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-emerald-500 mb-2">
            <ClipboardList size={14} />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">Operations Ledger</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-950">Bookings</h1>
        </div>

        <div className="relative w-full xl:w-96">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-12 !py-4 !rounded-2xl !bg-white font-semibold" placeholder="Search traveler, tour, destination..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard label="Total Bookings" value={bookings.length} icon={ClipboardList} tone="bg-emerald-50 text-emerald-500" />
        <StatCard label="Pending" value={bookings.filter(b => b.status === "pending").length} icon={Calendar} tone="bg-amber-50 text-amber-500" />
        <StatCard label="Confirmed" value={bookings.filter(b => b.status === "confirmed").length} icon={Check} tone="bg-slate-100 text-slate-900" />
        <StatCard label="Booking Value" value={formatPKR(revenue)} icon={Wallet} tone="bg-rose-50 text-rose-500" />
      </div>

      <section className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-sm">
        <div className="flex w-full overflow-x-auto bg-slate-100 p-1.5 rounded-2xl border border-slate-200 mb-6">
          {["all", "confirmed", "pending", "completed", "cancelled"].map(item => (
            <button key={item} onClick={() => setFilter(item)} className={`px-6 py-3 rounded-xl text-[10px] font-semibold uppercase tracking-widest transition-all ${filter === item ? "bg-slate-950 text-white shadow-lg" : "text-slate-500 hover:text-slate-950"}`}>
              {item}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="py-24 text-center">
            <ClipboardList size={42} className="mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-bold text-slate-950">No bookings found</h2>
            <p className="mt-2 text-xs font-medium uppercase tracking-widest text-slate-400">Nothing matches the current filter.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(booking => (
              <article key={booking.id} className="rounded-3xl border border-slate-200 bg-white p-5 md:p-6 hover:shadow-xl transition-all overflow-hidden">
                 <div className="grid grid-cols-1 2xl:grid-cols-[220px_minmax(160px,1fr)_minmax(380px,1fr)_220px] gap-5 2xl:items-start">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="h-12 w-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center font-semibold text-slate-900 shrink-0">
                      {booking.profiles?.full_name?.charAt(0) || <User size={18} />}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-950 truncate" title={booking.profiles?.full_name || "Traveler"}>{booking.profiles?.full_name || "Traveler"}</h3>
                      <span className="flex items-center gap-1">
                        <span className="text-[10px] font-normal uppercase tracking-widest text-slate-400">ID:</span>
                        <CopyableField value={booking.id} displayValue={`#${booking.id.slice(0, 8)}`} className="text-[10px] font-normal uppercase tracking-widest text-slate-400" />
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-950 truncate" title={booking.tours?.title || "Tour package"}>{booking.tours?.title || "Tour package"}</h4>
                    <p className="mt-1 text-xs font-normal text-slate-500 flex items-center gap-2">
                      <MapPin size={13} className="text-emerald-500 shrink-0" />
                      <span className="truncate" title={booking.tours?.destination || "Destination"}>{booking.tours?.destination || "Destination"}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 min-w-0">
                    <DetailTile icon={Calendar} label="Travel Date" value={new Date(booking.travel_date).toLocaleDateString()} />
                    <DetailTile icon={Users} label="Group" value={`${booking.group_size} people`} />
                    <DetailTile icon={Wallet} label="Revenue" value={formatPKR(booking.total_price || 0)} />
                    <DetailTile icon={CreditCard} label="Payment" value={booking.payment_status || "pending"} />
                  </div>

                  {/* Fixed-width action column — always reserves same space */}
                  <div className="flex flex-wrap items-center justify-start 2xl:justify-end gap-3 2xl:min-h-[44px]">
                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-semibold uppercase tracking-widest border ${statusClass(booking.status)}`}>{booking.status}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {booking.status === "pending" && (
                        <>
                          <button className="h-11 w-11 rounded-2xl border border-emerald-400 bg-white text-emerald-500 flex items-center justify-center transition-all hover:bg-emerald-500 hover:text-white hover:shadow-lg hover:shadow-emerald-500/20" onClick={() => handleUpdateStatus(booking.id, "confirmed")} aria-label="Confirm booking">
                            <Check size={17} />
                          </button>
                          <button className="h-11 w-11 rounded-2xl bg-white text-rose-500 border border-rose-200 flex items-center justify-center transition-all hover:bg-rose-500 hover:text-white hover:shadow-lg hover:shadow-rose-500/20" onClick={() => handleUpdateStatus(booking.id, "cancelled")} aria-label="Cancel booking">
                            <X size={17} />
                          </button>
                        </>
                      )}
                      <button
                        className="h-11 w-11 rounded-2xl bg-white text-rose-500 border border-rose-200 flex items-center justify-center transition-all hover:bg-rose-500 hover:text-white hover:shadow-lg hover:shadow-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        onClick={() => handleDelete(booking.id)}
                        disabled={deletingId === booking.id}
                        aria-label="Delete booking"
                        title="Delete booking"
                      >
                        {deletingId === booking.id ? <div className="loading-spinner h-4 w-4 border-rose-500" /> : <Trash2 size={17} />}
                      </button>
                      {profile && <StartChatButton bookingId={booking.id} userId={booking.user_id} companyId={profile.id} otherPartyName={booking.profiles?.full_name || "Traveler"} currentRole="company" />}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
