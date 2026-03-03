import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CampaignFormData } from "./CampaignStepBrief";

interface Props {
  form: CampaignFormData;
  update: (field: string, value: string | boolean) => void;
}

const CampaignStepBudget = ({ form, update }: Props) => (
  <>
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="budget_total">Total Budget</Label>
        <Input id="budget_total" type="number" placeholder="5000000" value={form.budget_total} onChange={(e) => update("budget_total", e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="budget_per_creator">Budget per Creator</Label>
        <Input id="budget_per_creator" type="number" placeholder="500000" value={form.budget_per_creator} onChange={(e) => update("budget_per_creator", e.target.value)} />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Currency</Label>
        <Select value={form.currency} onValueChange={(v) => update("currency", v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="IDR">IDR (Rupiah)</SelectItem>
            <SelectItem value="USD">USD</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="deadline">Deadline</Label>
        <Input id="deadline" type="date" value={form.deadline} onChange={(e) => update("deadline", e.target.value)} />
      </div>
    </div>
    <div className="space-y-2">
      <Label htmlFor="max_creators">Max Creators</Label>
      <Input id="max_creators" type="number" placeholder="5" min="1" value={form.max_creators} onChange={(e) => update("max_creators", e.target.value)} />
      <p className="text-xs text-muted-foreground">Maximum number of creators who can be hired for this campaign.</p>
    </div>
  </>
);

export default CampaignStepBudget;
