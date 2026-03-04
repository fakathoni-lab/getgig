import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Tooltip,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

const tierColors: Record<string, { hex: string; label: string; icon: string }> = {
  bronze: { hex: "#CD7F32", label: "Bronze", icon: "🥉" },
  silver: { hex: "#C0C0C0", label: "Silver", icon: "🥈" },
  gold: { hex: "#FFD700", label: "Gold", icon: "🥇" },
  diamond: { hex: "#B9F2FF", label: "Diamond", icon: "💎" },
};

interface TrustScoreRadarProps {
  trustScore: number;
  trustTier: string;
  dimensions?: {
    delivery_speed: number;
    content_quality: number;
    communication: number;
    completion_rate: number;
    brand_satisfaction: number;
  } | null;
}

const TrustScoreRadar = ({ trustScore, trustTier, dimensions }: TrustScoreRadarProps) => {
  const tier = tierColors[trustTier] || tierColors.bronze;

  // Normalize dimensions to percentage (each dimension has different max)
  const radarData = dimensions
    ? [
        { dimension: "Speed", value: (dimensions.delivery_speed / 25) * 100, max: 25 },
        { dimension: "Quality", value: (dimensions.content_quality / 25) * 100, max: 25 },
        { dimension: "Communication", value: (dimensions.communication / 15) * 100, max: 15 },
        { dimension: "Completion", value: (dimensions.completion_rate / 20) * 100, max: 20 },
        { dimension: "Satisfaction", value: (dimensions.brand_satisfaction / 20) * 100, max: 20 },
      ]
    : [
        { dimension: "Speed", value: 0, max: 25 },
        { dimension: "Quality", value: 0, max: 25 },
        { dimension: "Communication", value: 0, max: 15 },
        { dimension: "Completion", value: 0, max: 20 },
        { dimension: "Satisfaction", value: 0, max: 20 },
      ];

  return (
    <Card className="rounded-2xl">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-bold">Trust Score</CardTitle>
          <Badge
            className="border-0 font-semibold gap-1"
            style={{ backgroundColor: `${tier.hex}20`, color: tier.hex }}
          >
            {tier.icon} {tier.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Score display */}
        <div className="flex items-center justify-center gap-3">
          <div
            className="relative w-20 h-20 rounded-full flex items-center justify-center"
            style={{
              background: `conic-gradient(${tier.hex} ${trustScore * 3.6}deg, hsl(var(--muted)) ${trustScore * 3.6}deg)`,
            }}
          >
            <div className="w-16 h-16 rounded-full bg-card flex items-center justify-center">
              <span className="text-xl font-extrabold text-foreground">
                {trustScore.toFixed(0)}
              </span>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground flex items-center gap-1">
              <ShieldCheck className="h-4 w-4" style={{ color: tier.hex }} />
              {tier.label} Creator
            </p>
            <p className="text-xs text-muted-foreground">out of 100 points</p>
          </div>
        </div>

        {/* Radar chart */}
        <div className="w-full h-52">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis
                dataKey="dimension"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={false}
                axisLine={false}
              />
              <Radar
                name="Score"
                dataKey="value"
                stroke={tier.hex}
                fill={tier.hex}
                fillOpacity={0.25}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [`${value.toFixed(0)}%`, "Score"]}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Dimension breakdown */}
        {dimensions && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            {radarData.map((d) => (
              <div key={d.dimension} className="flex justify-between px-2 py-1.5 rounded-lg bg-muted/50">
                <span className="text-muted-foreground">{d.dimension}</span>
                <span className="font-semibold text-foreground">{d.value.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TrustScoreRadar;
