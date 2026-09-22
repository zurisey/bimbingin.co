import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function CariMentor() {
  const [mentors, setMentors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMentors = async () => {
      const { data, error } = await supabase
        .from('merchants')
        .select(`id, specialization, bio, hourly_rate, rating, profiles (full_name, university)`)
        .eq('is_verified', true);
      
      if (!error && data) setMentors(data);
      setIsLoading(false);
    };
    fetchMentors();
  }, []);

  const handlePesan = async (mentor) => {
    try {
      if (!import.meta.env.VITE_MIDTRANS_CLIENT_KEY || !window.snap) {
        throw new Error('Midtrans belum dikonfigurasi.');
      }

      // 1. Panggil Edge Function Supabase untuk membuat tagihan Midtrans
      const { data, error } = await supabase.functions.invoke('create-midtrans-transaction', {
        body: {
          orderId: `BMB-${globalThis.crypto.randomUUID()}`,
          grossAmount: mentor.hourly_rate,
          merchantName: mentor.profiles.full_name
        }
      });

      if (error) throw error;

      // 2. Tampilkan Pop-up Midtrans menggunakan Snap Token yang didapat
      window.snap.pay(data.snapToken, {
        onSuccess: () => alert("Pembayaran Berhasil! Silakan cek dasbor."),
        onPending: () => alert("Menunggu pembayaran Anda."),
        onError: () => alert("Pembayaran gagal.")
      });

    } catch {
      alert("Terjadi kesalahan sistem pembayaran.");
    }
  };

  if (isLoading) return <div className="text-center py-20 font-bold text-blue-600 animate-pulse">Memuat Mentor...</div>;

  return (
    <div>
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">Pilih Mentor Ahli Anda</h1>
        <p className="text-slate-600">Harga transparan. Pembayaran aman dengan rekber.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mentors.map((mentor) => (
          <div key={mentor.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg hover:border-blue-200 transition p-6 flex flex-col h-full">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-slate-900">{mentor.profiles?.full_name}</h3>
              <p className="text-sm text-blue-600 font-bold mb-3">{mentor.profiles?.university}</p>
              <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-md mb-4 border border-blue-100">
                {mentor.specialization}
              </span>
              <p className="text-slate-600 text-sm line-clamp-3 mb-6">{mentor.bio}</p>
            </div>
            <div className="border-t border-slate-100 pt-4 flex items-center justify-between mt-auto">
              <div>
                <p className="text-xs text-slate-500 font-medium">Tarif / Jam</p>
                <p className="text-lg font-extrabold text-slate-900">Rp {parseInt(mentor.hourly_rate).toLocaleString('id-ID')}</p>
              </div>
              <button 
                onClick={() => handlePesan(mentor)}
                className="px-5 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-blue-600 transition shadow-md"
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