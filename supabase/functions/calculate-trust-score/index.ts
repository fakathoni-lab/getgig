import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { creator_id } = await req.json();
    if (!creator_id) {
      return new Response(JSON.stringify({ error: "creator_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get creator profile
    const { data: creator, error: creatorErr } = await supabase
      .from("creator_profiles")
      .select("id, user_id, trust_score, trust_tier")
      .eq("id", creator_id)
      .single();
    if (creatorErr || !creator) {
      return new Response(JSON.stringify({ error: "Creator not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get profile id for the creator
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", creator.user_id)
      .single();
    const profileId = profile?.id;

    // 1. Delivery Speed (20 pts + 5 bonus)
    // Get accepted applications with their deliverables and campaign deadlines
    const { data: applications } = await supabase
      .from("campaign_applications")
      .select("id, campaign_id")
      .eq("creator_id", creator_id)
      .eq("status", "accepted");

    const acceptedAppIds = (applications || []).map((a) => a.id);
    const totalAccepted = acceptedAppIds.length;

    let deliverySpeedScore = 0;
    let completedGigs = 0;

    if (acceptedAppIds.length > 0) {
      // Get approved deliverables
      const { data: deliverables } = await supabase
        .from("deliverables")
        .select("application_id, submitted_at, approved_at, status")
        .in("application_id", acceptedAppIds);

      const approvedDeliverables = (deliverables || []).filter(
        (d) => d.status === "approved"
      );
      completedGigs = approvedDeliverables.length;

      // Get campaign deadlines
      const campaignIds = [
        ...new Set((applications || []).map((a) => a.campaign_id)),
      ];
      const { data: campaigns } = await supabase
        .from("campaigns")
        .select("id, deadline")
        .in("id", campaignIds);

      const campaignDeadlineMap = new Map(
        (campaigns || []).map((c) => [c.id, c.deadline])
      );
      const appCampaignMap = new Map(
        (applications || []).map((a) => [a.id, a.campaign_id])
      );

      if (approvedDeliverables.length > 0) {
        let totalSpeedPoints = 0;
        let scoredCount = 0;

        for (const d of approvedDeliverables) {
          const campaignId = appCampaignMap.get(d.application_id);
          const deadline = campaignId
            ? campaignDeadlineMap.get(campaignId)
            : null;

          if (deadline && d.submitted_at) {
            const deadlineDate = new Date(deadline).getTime();
            const submittedDate = new Date(d.submitted_at).getTime();
            const now = Date.now();

            // Calculate how much time was available vs how much was used
            // Higher score = earlier delivery
            const totalTime = deadlineDate - (deadlineDate - 30 * 24 * 60 * 60 * 1000); // assume 30-day window
            const timeUsed = submittedDate - (deadlineDate - 30 * 24 * 60 * 60 * 1000);
            const ratio = Math.max(0, Math.min(1, 1 - timeUsed / totalTime));

            let points = ratio * 20;
            // Bonus 5pts if submitted before deadline
            if (submittedDate < deadlineDate) {
              points = Math.min(25, points + 5);
            }
            totalSpeedPoints += points;
            scoredCount++;
          } else {
            // No deadline set — give 15 pts (neutral)
            totalSpeedPoints += 15;
            scoredCount++;
          }
        }
        deliverySpeedScore =
          scoredCount > 0 ? totalSpeedPoints / scoredCount : 0;
      }
    }

    // 2. Content Quality (25 pts) — from reviews.content_quality_score
    const { data: reviews } = await supabase
      .from("reviews")
      .select(
        "rating, content_quality_score, communication_score, campaign_id"
      )
      .eq("reviewee_id", profileId || creator.user_id);

    const contentScores = (reviews || [])
      .map((r) => r.content_quality_score)
      .filter((s): s is number => s !== null);
    const contentQualityScore =
      contentScores.length > 0
        ? (contentScores.reduce((a, b) => a + b, 0) / contentScores.length / 5) * 25
        : 0;

    // 3. Communication (15 pts) — from reviews.communication_score
    const commScores = (reviews || [])
      .map((r) => r.communication_score)
      .filter((s): s is number => s !== null);
    const communicationScore =
      commScores.length > 0
        ? (commScores.reduce((a, b) => a + b, 0) / commScores.length / 5) * 15
        : 0;

    // 4. Completion Rate (20 pts)
    const completionRate =
      totalAccepted > 0 ? (completedGigs / totalAccepted) * 20 : 0;

    // 5. Brand Satisfaction (20 pts) — 5-star reviews / total reviews
    const totalReviews = (reviews || []).length;
    const fiveStarReviews = (reviews || []).filter((r) => r.rating === 5).length;
    const brandSatisfaction =
      totalReviews > 0 ? (fiveStarReviews / totalReviews) * 20 : 0;

    // Total score (0-100)
    const totalScore = Math.min(
      100,
      Math.round(
        (deliverySpeedScore +
          contentQualityScore +
          communicationScore +
          completionRate +
          brandSatisfaction) *
          10
      ) / 10
    );

    // Determine tier
    let newTier: string = "bronze";
    if (totalScore >= 95 && completedGigs >= 50) {
      newTier = "diamond"; // Note: Diamond also requires manual review, keep as gold unless already diamond
      // If already diamond, keep it; otherwise cap at gold (manual review needed)
      if (creator.trust_tier === "diamond") {
        newTier = "diamond";
      } else {
        newTier = "gold"; // Auto-promote caps at gold; diamond requires manual review
      }
    } else if (totalScore >= 85 && completedGigs >= 20) {
      newTier = "gold";
    } else if (totalScore >= 70 && completedGigs >= 5) {
      newTier = "silver";
    }

    const scoreBefore = Number(creator.trust_score) || 0;

    // Update creator_profiles
    await supabase
      .from("creator_profiles")
      .update({
        trust_score: totalScore,
        trust_tier: newTier,
      })
      .eq("id", creator_id);

    // Write trust_score_history via service role (bypasses RLS)
    await supabase.from("trust_score_history").insert({
      creator_id,
      score_before: scoreBefore,
      score_after: totalScore,
      reason: `Auto-calculated: speed=${deliverySpeedScore.toFixed(1)}, quality=${contentQualityScore.toFixed(1)}, comm=${communicationScore.toFixed(1)}, completion=${completionRate.toFixed(1)}, satisfaction=${brandSatisfaction.toFixed(1)}. Gigs=${completedGigs}. Tier=${newTier}`,
    });

    return new Response(
      JSON.stringify({
        success: true,
        trust_score: totalScore,
        trust_tier: newTier,
        dimensions: {
          delivery_speed: Math.round(deliverySpeedScore * 10) / 10,
          content_quality: Math.round(contentQualityScore * 10) / 10,
          communication: Math.round(communicationScore * 10) / 10,
          completion_rate: Math.round(completionRate * 10) / 10,
          brand_satisfaction: Math.round(brandSatisfaction * 10) / 10,
        },
        completed_gigs: completedGigs,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Trust score calculation error:", err);
    return new Response(
      JSON.stringify({ error: err.message || "Internal error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
