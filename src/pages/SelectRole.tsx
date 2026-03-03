import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const SelectRole = () => {
  const { user, role, setRole, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selected, setSelected] = useState<"brand" | "creator" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;
  if (!user) { navigate("/login"); return null; }
  if (role) { navigate("/dashboard"); return null; }

  const handleContinue = async () => {
    if (!selected) return;
    setSubmitting(true);
    const { error } = await setRole(selected);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      navigate(selected === "creator" ? "/onboarding/creator" : "/onboarding/brand");
    }
    setSubmitting(false);
  };

  const roles = [
    {
      value: "brand" as const,
      icon: Building2,
      title: "I'm a Brand",
      description: "I want to find creators and run influencer campaigns",
    },
    {
      value: "creator" as const,
      icon: Sparkles,
      title: "I'm a Creator",
      description: "I want to discover brand deals and grow my career",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-lg text-center">
        <h1 className="text-3xl font-extrabold text-foreground mb-2">Welcome to Giggo 👋</h1>
        <p className="text-muted-foreground mb-8">How will you use the platform?</p>

        <div className="grid gap-4 mb-8">
          {roles.map((r) => (
            <Card
              key={r.value}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selected === r.value
                  ? "ring-2 ring-primary border-primary"
                  : "border-border"
              }`}
              onClick={() => setSelected(r.value)}
            >
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-xl bg-primary/10 p-3">
                  <r.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-foreground">{r.title}</p>
                  <p className="text-sm text-muted-foreground">{r.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Button
          className="w-full rounded-full font-bold"
          size="lg"
          disabled={!selected || submitting}
          onClick={handleContinue}
        >
          {submitting ? "Setting up..." : "Continue"}
        </Button>
      </div>
    </div>
  );
};

export default SelectRole;
