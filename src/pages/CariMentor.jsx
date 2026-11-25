import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { formatRupiah } from "../lib/format";

export default function CariMentor() {
  const [mentors, setMentors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMentors = async () => {
      const { data, error } = await supabase
        .from("merchants")
        .select("id, specialization, bio, hourly_rate, rating, profiles (full_name, university)")
        .eq("is_verified", true);

      if (!error && data) setMentors(data);
      setIsLoading(false);
    };
    fetchMentors();
  }, []);

  const handlePesan = async (mentor) => {
    try {
      if (!import.meta.env.VITE_MIDTRANS_CLIENT_KEY || !window.snap) {
        throw new Error("Midtrans belum dikonfigurasi.");
      }

      const { data, error } = await supabase.functions.invoke("create-midtrans-transaction", {
        body: {
          orderId: `BMB-${globalThis.crypto.randomUUID()}`,
          grossAmount: mentor.hourly_rate,
          merchantName: mentor.profiles?.full_name,
        },
      });

      if (error) throw error;

      window.snap.pay(data.snapToken, {
        onSuccess: () => alert("Pembayaran Berhasil! Silakan cek dasbor."),
        onPending: () => alert("Menunggu pembayaran Anda."),
        onError: () => alert("Pembayaran gagal."),
      });
    } catch {
      alert("Terjadi kesalahan sistem pembayaran.");
    }
  };

  if (isLoading) return <div className="text-center py-20 font-bold text-bimbingin-dark animate-pulse">Memuat Mentor...</div>;

  return (
    <div className="view--app">
      <div className="mb-10 text-center">
        <h1 className="font-display text-3xl text-bimbingin-dark mb-2">Pilih Mentor Ahli Anda</h1>
        <p className="text-bimbingin-muted">Harga transparan. Pembayaran aman dengan rekber.</p>
      </div>
      <div className="mentor-grid">
        {mentors.map((mentor) => (
          <div key={mentor.id} className="mentor-card">
            <div>
              <h3 className="mentor-card__name">{mentor.profiles?.full_name}</h3>
              <p className="text-sm text-bimbingin-dark font-bold mb-2">{mentor.profiles?.university}</p>
              <span className="media-badge mb-3">{mentor.specialization}</span>
              <p className="text-bimbingin-muted text-sm line-clamp-3 mb-4">{mentor.bio}</p>
            </div>
            <div className="border-t border-bimbingin-dark/15 pt-4 flex items-center justify-between mt-auto">
              <div>
                <p className="text-xs text-bimbingin-muted font-medium">Tarif / Jam</p>
                <p className="price-current">{formatRupiah(mentor.hourly_rate)}</p>
              </div>
              <button
                type="button"
                onClick={() => handlePesan(mentor)}
                className="btn-action-emerald btn-action-emerald--pill !min-w-0 !px-5 !h-10 !text-base"
              >
                Pesan
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
