import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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
    const { payment_id, deliverable_id } = await req.json();

    if (!payment_id || !deliverable_id) {
      return new Response(
        JSON.stringify({ error: "payment_id and deliverable_id required" }),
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

    // Verify the brand owns this payment
    const { data: payment, error: payErr } = await supabaseAdmin
      .from("payments")
      .select("*, campaigns(title, brand_id)")
      .eq("id", payment_id)
      .single();

    if (payErr || !payment) {
      return new Response(JSON.stringify({ error: "Payment not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check brand ownership
    const { data: brand } = await supabaseAdmin
      .from("brand_profiles")
      .select("id")
      .eq("user_id", profile.id)
      .single();

    if (!brand || (payment.campaigns as any)?.brand_id !== brand.id) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!["funded", "held"].includes(payment.escrow_status)) {
      return new Response(
        JSON.stringify({ error: "Payment not in releasable state" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Approve deliverable
    const { error: delErr } = await supabaseAdmin
      .from("deliverables")
      .update({ status: "approved", approved_at: new Date().toISOString() })
      .eq("id", deliverable_id);

    if (delErr) throw delErr;

    // Release payment
    const { error: relErr } = await supabaseAdmin
      .from("payments")
      .update({
        escrow_status: "released",
        released_at: new Date().toISOString(),
      })
      .eq("id", payment_id);

    if (relErr) throw relErr;

    // Get creator user_id for notification
    const { data: creatorProfile } = await supabaseAdmin
      .from("creator_profiles")
      .select("user_id")
      .eq("id", payment.creator_id)
      .single();

    // Notify creator
    if (creatorProfile) {
      await supabaseAdmin.from("notifications").insert({
        user_id: creatorProfile.user_id,
        type: "payment_released",
        title: "Payment released! 🎉",
        body: `Your payment of $${(Number(payment.creator_payout) / 100).toFixed(2)} has been released.`,
        related_entity_type: "payment",
        related_entity_id: payment.id,
      });
    }

    // Notify brand
    await supabaseAdmin.from("notifications").insert({
      user_id: profile.id,
      type: "deliverable_approved",
      title: "Deliverable approved",
      body: "You approved a deliverable and released the payment.",
      related_entity_type: "deliverable",
      related_entity_id: deliverable_id,
    });

    // Trigger trust score recalculation
    try {
      const baseUrl = Deno.env.get("SUPABASE_URL")!;
      await fetch(`${baseUrl}/functions/v1/calculate-trust-score`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
        },
        body: JSON.stringify({ creator_id: payment.creator_id }),
      });
    } catch (e) {
      console.error("Trust score recalc failed (non-blocking):", e);
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("release-payment error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
