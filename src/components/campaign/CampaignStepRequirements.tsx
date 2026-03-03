import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import type { CampaignFormData } from "./CampaignStepBrief";

interface Props {
  form: CampaignFormData;
  update: (field: string, value: string | boolean) => void;
  setForm: React.Dispatch<React.SetStateAction<CampaignFormData>>;
}

const CampaignStepRequirements = ({ form, update, setForm }: Props) => {
  const addNiche = () => {
    const val = form.niche_input.trim();
    if (val && !form.required_niche.includes(val)) {
      setForm((prev) => ({
        ...prev,
        required_niche: [...prev.required_niche, val],
        niche_input: "",
      }));
    }
  };

  const removeNiche = (niche: string) => {
    setForm((prev) => ({
      ...prev,
      required_niche: prev.required_niche.filter((n) => n !== niche),
    }));
  };

  const addDeliverable = () => {
    const val = form.deliverable_input.trim();
    if (val && !form.deliverables.includes(val)) {
      setForm((prev) => ({
        ...prev,
        deliverables: [...prev.deliverables, val],
        deliverable_input: "",
      }));
    }
  };

  const removeDeliverable = (d: string) => {
    setForm((prev) => ({
      ...prev,
      deliverables: prev.deliverables.filter((item) => item !== d),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Niche tags */}
      <div className="space-y-2">
        <Label>Required Niche / Categories</Label>
        <div className="flex gap-2">
          <Input
            placeholder="e.g. Beauty, Fashion, Tech..."
            value={form.niche_input}
            onChange={(e) => update("niche_input", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addNiche())}
          />
          <Button type="button" size="icon" variant="outline" onClick={addNiche}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {form.required_niche.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {form.required_niche.map((n) => (
              <Badge key={n} variant="secondary" className="gap-1">
                {n}
                <button onClick={() => removeNiche(n)} className="ml-1 hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Deliverables */}
      <div className="space-y-2">
        <Label>Required Deliverables</Label>
        <div className="flex gap-2">
          <Input
            placeholder="e.g. 1x Instagram Reel, 2x Stories..."
            value={form.deliverable_input}
            onChange={(e) => update("deliverable_input", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addDeliverable())}
          />
          <Button type="button" size="icon" variant="outline" onClick={addDeliverable}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {form.deliverables.length > 0 && (
          <div className="flex flex-col gap-2 pt-1">
            {form.deliverables.map((d, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm">
                <span>{d}</span>
                <button onClick={() => removeDeliverable(d)} className="text-muted-foreground hover:text-destructive">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Public toggle */}
      <div className="flex items-center gap-2">
        <input type="checkbox" id="public" checked={form.is_public} onChange={(e) => update("is_public", e.target.checked)} className="rounded border-border" />
        <Label htmlFor="public" className="text-sm text-muted-foreground">Make this campaign public (visible to all creators)</Label>
      </div>
    </div>
  );
};

export default CampaignStepRequirements;
