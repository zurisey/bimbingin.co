// DIPERTAHANKAN - Payment flow Midtrans lama tidak diubah.
import { supabase } from "./supabase";

/**
 * processPayment() mencoba jalur pembayaran ASLI lewat Midtrans Snap:
 *   1. Panggil Supabase Edge Function `create-midtrans-transaction` untuk
 *      membuat snap_token di server (server key TIDAK pernah ada di frontend).
 *   2. Buka popup Midtrans Snap (window.snap.pay) menggunakan token itu.
 *
 * Kalau Edge Function belum di-deploy, secret MIDTRANS_SERVER_KEY belum
 * diset, atau skrip Snap gagal dimuat (mis. lokal/offline), fungsi ini
 * OTOMATIS jatuh ke "Mode Simulasi" (window.confirm) — persis seperti
 * perilaku sebelumnya — supaya fitur pemesanan & perpanjangan sesi TIDAK
 * pernah rusak/blocked hanya karena payment gateway belum siap penuh.
 *
 * @param {Object} params
 * @param {string} params.transactionId - id baris di tabel `transactions`
 * @param {number} params.amount - nominal dalam Rupiah
 * @param {string} params.description - teks ringkas untuk dialog simulasi
 * @param {Object} [params.customer] - { first_name, email, phone }
 * @returns {Promise<{ simulated: boolean }>}
 */
export async function processPayment({ transactionId, amount, description, customer }) {
  try {
    if (typeof window === "undefined" || typeof window.snap?.pay !== "function") {
      throw new Error("SNAP_NOT_LOADED");
    }

    const { data, error } = await supabase.functions.invoke("create-midtrans-transaction", {
      body: { transaction_id: transactionId, amount, customer },
    });

    if (error || !data?.token) {
      throw new Error("EDGE_FUNCTION_UNAVAILABLE");
    }

    await new Promise((resolve, reject) => {
      window.snap.pay(data.token, {
        onSuccess: () => resolve(),
        onPending: () => resolve(),
        onError: () => reject(new Error("Pembayaran ditolak oleh Midtrans.")),
        onClose: () => reject(new Error("CANCELLED")),
      });
    });

    return { simulated: false };
  } catch (err) {
    if (err.message === "CANCELLED") throw new Error("Pembayaran dibatalkan.", { cause: err });

    // ---- Fallback ke simulasi manual ----
    const ok = window.confirm(
      `[Mode Simulasi Pembayaran]\n${description}\nTotal: Rp ${Math.round(amount).toLocaleString("id-ID")}\n\n` +
      `Gateway Midtrans belum sepenuhnya terhubung di environment ini, lanjutkan dengan simulasi pembayaran?`
    );
    if (!ok) throw new Error("Pembayaran dibatalkan.", { cause: err });
    return { simulated: true };
  }
}