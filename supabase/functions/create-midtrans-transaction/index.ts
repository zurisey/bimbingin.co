import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const orderId = body.transaction_id || body.orderId || `BMB-${crypto.randomUUID()}`;
    const grossAmount = Math.max(1000, Math.round(Number(body.amount ?? body.grossAmount ?? 0)));
    const itemName = body.merchantName || "Sesi Bimbingan Akademik bimbingin.co";
    const customer = body.customer || undefined;

    const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY");
    if (!serverKey) {
      return new Response(
        JSON.stringify({ error: "MIDTRANS_SERVER_KEY belum dikonfigurasi di Supabase Secrets." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const isProd = Deno.env.get("MIDTRANS_IS_PRODUCTION") === "true";
    const snapUrl = isProd
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions";

    const encodedKey = btoa(`${serverKey}:`);
    const payload: Record<string, unknown> = {
      transaction_details: { order_id: orderId, gross_amount: grossAmount },
      item_details: [{ id: "BIMBINGAN", price: grossAmount, quantity: 1, name: String(itemName).slice(0, 50) }],
    };
    if (customer) payload.customer_details = customer;

    const response = await fetch(snapUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Basic ${encodedKey}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok || !data?.token) {
      return new Response(
        JSON.stringify({ error: data?.error_messages?.[0] || "Gagal membuat transaksi Midtrans." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ token: data.token, snapToken: data.token, redirect_url: data.redirect_url }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
