import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, webhook-id, webhook-signature, webhook-timestamp",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const eventType = body.type;

    console.log("Polar webhook received:", eventType);

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Handle checkout completed (payment successful)
    if (eventType === "checkout.completed") {
      const checkout = body.data;
      const metadata = checkout.metadata || {};
      const paymentId = metadata.payment_id;

      if (!paymentId) {
        console.error("No payment_id in checkout metadata");
        return new Response(JSON.stringify({ received: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Verify payment exists and is still pending
      const { data: payment, error: fetchErr } = await supabaseAdmin
        .from("payments")
        .select("*, campaigns(title)")
        .eq("id", paymentId)
        .single();

      if (fetchErr || !payment) {
        console.error("Payment not found:", paymentId);
        return new Response(JSON.stringify({ received: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (payment.escrow_status !== "pending") {
        console.log("Payment already processed:", paymentId);
        return new Response(JSON.stringify({ received: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Update payment to funded
      const { error: updateErr } = await supabaseAdmin
        .from("payments")
        .update({
          escrow_status: "funded",
          funded_at: new Date().toISOString(),
          payment_method: "polar",
          xendit_invoice_id: checkout.id,
        })
        .eq("id", paymentId);

      if (updateErr) {
        console.error("Failed to update payment:", updateErr);
        throw updateErr;
      }

      // Get brand profile for notification
      const { data: brandProfile } = await supabaseAdmin
        .from("brand_profiles")
        .select("user_id")
        .eq("id", payment.brand_id)
        .single();

      // Get creator profile for notification
      const { data: creatorProfile } = await supabaseAdmin
        .from("creator_profiles")
        .select("user_id")
        .eq("id", payment.creator_id)
        .single();

      const campaignTitle = (payment.campaigns as any)?.title || "Campaign";

      // Notify brand
      if (brandProfile) {
        await supabaseAdmin.from("notifications").insert({
          user_id: brandProfile.user_id,
          type: "payment_funded",
          title: "Escrow funded ✅",
          body: `Your payment of $${(Number(payment.amount) / 100).toFixed(2)} for "${campaignTitle}" has been funded and held in escrow.`,
          related_entity_type: "payment",
          related_entity_id: payment.id,
        });
      }

      // Notify creator
      if (creatorProfile) {
        await supabaseAdmin.from("notifications").insert({
          user_id: creatorProfile.user_id,
          type: "escrow_funded",
          title: "Payment secured! 🔒",
          body: `The brand has funded $${(Number(payment.creator_payout) / 100).toFixed(2)} in escrow for "${campaignTitle}". Start working on your deliverables!`,
          related_entity_type: "payment",
          related_entity_id: payment.id,
        });
      }

      console.log("Payment funded successfully:", paymentId);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Webhook error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
