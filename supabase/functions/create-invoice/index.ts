import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const POLAR_PRODUCT_ID = "decb96c9-8738-4299-9178-d38a22ac3eb6";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const supabaseUser = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } =
      await supabaseUser.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claimsData.claims.sub;
    const { campaign_id, creator_id, amount } = await req.json();

    if (!campaign_id || !creator_id || !amount) {
      return new Response(
        JSON.stringify({ error: "campaign_id, creator_id, and amount are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get brand profile
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (!profile) {
      return new Response(JSON.stringify({ error: "Profile not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: brand } = await supabaseAdmin
      .from("brand_profiles")
      .select("id")
      .eq("user_id", profile.id)
      .single();

    if (!brand) {
      return new Response(JSON.stringify({ error: "Brand profile not found" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify brand owns this campaign
    const { data: campaign } = await supabaseAdmin
      .from("campaigns")
      .select("id, title")
      .eq("id", campaign_id)
      .eq("brand_id", brand.id)
      .single();

    if (!campaign) {
      return new Response(JSON.stringify({ error: "Campaign not found or not yours" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Calculate fees (amount is in cents USD)
    const platformFee = Math.round(amount * 0.10);
    const totalAmount = amount + platformFee;
    const creatorPayout = amount;

    // Create payment record first
    const { data: payment, error: payErr } = await supabaseAdmin
      .from("payments")
      .insert({
        campaign_id,
        brand_id: brand.id,
        creator_id,
        amount: totalAmount,
        platform_fee: platformFee,
        creator_payout: creatorPayout,
        currency: "USD",
        escrow_status: "pending",
      })
      .select()
      .single();

    if (payErr) throw payErr;

    // Create Polar checkout session with ad-hoc fixed price
    const polarResponse = await fetch("https://api.polar.sh/v1/checkouts/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("POLAR_ACCESS_TOKEN")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        products: [POLAR_PRODUCT_ID],
        prices: {
          [POLAR_PRODUCT_ID]: [
            {
              amount_type: "fixed",
              price_amount: totalAmount,
              price_currency: "usd",
            },
          ],
        },
        metadata: {
          payment_id: payment.id,
          campaign_id,
          creator_id,
        },
        success_url: `${Deno.env.get("SUPABASE_URL")?.replace(".supabase.co", ".lovable.app") || "https://rapid-site-grab.lovable.app"}/dashboard/payments?funded=true`,
      }),
    });

    if (!polarResponse.ok) {
      const errBody = await polarResponse.text();
      console.error("Polar checkout error:", errBody);
      // Clean up the payment record
      await supabaseAdmin.from("payments").delete().eq("id", payment.id);
      return new Response(
        JSON.stringify({ error: "Failed to create checkout session", details: errBody }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const checkout = await polarResponse.json();

    // Store Polar checkout ID on the payment
    await supabaseAdmin
      .from("payments")
      .update({ xendit_invoice_id: checkout.id })
      .eq("id", payment.id);

    return new Response(
      JSON.stringify({
        checkout_url: checkout.url,
        checkout_id: checkout.id,
        payment_id: payment.id,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("create-invoice error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
