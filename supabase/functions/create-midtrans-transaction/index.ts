// DIPERTAHANKAN - Endpoint Midtrans lama dipertahankan apa adanya.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { orderId, grossAmount, merchantName } = await req.json()
    // GANTI DENGAN SERVER KEY MIDTRANS ANDA
    const SERVER_KEY = 'SB-Mid-server-XXXXXX'; 
    const encodedKey = btoa(SERVER_KEY + ':');

    const response = await fetch('https://app.sandbox.midtrans.com/snap/v1/transactions', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Basic ${encodedKey}`
      },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: grossAmount },
        item_details: [{ id: "BIMBINGAN", price: grossAmount, quantity: 1, name: merchantName }]
      })
    })

    const data = await response.json()
    return new Response(JSON.stringify({ snapToken: data.token }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: corsHeaders })
  }
})