import { Badge } from "@/components/ui/badge";
import type { CampaignFormData } from "./CampaignStepBrief";

interface Props {
  form: CampaignFormData;
}

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="rounded-xl bg-accent/50 p-4 space-y-1">
    <p className="text-sm text-muted-foreground">{label}</p>
    <div className="font-semibold text-foreground">{children}</div>
  </div>
);

const CampaignStepReview = ({ form }: Props) => (
  <div className="space-y-4">
    <Field label="Title">{form.title}</Field>
    {form.description && <Field label="Description"><span className="font-normal">{form.description}</span></Field>}

    <div className="grid grid-cols-2 gap-4">
      <Field label="Type"><span className="capitalize">{form.campaign_type}</span></Field>
      {form.budget_total && (
        <Field label="Total Budget">{form.currency} {Number(form.budget_total).toLocaleString("id-ID")}</Field>
      )}
      {form.budget_per_creator && (
        <Field label="Per Creator">{form.currency} {Number(form.budget_per_creator).toLocaleString("id-ID")}</Field>
      )}
      {form.deadline && <Field label="Deadline">{form.deadline}</Field>}
      {form.max_creators && <Field label="Max Creators">{form.max_creators}</Field>}
    </div>

    {form.required_niche.length > 0 && (
      <Field label="Required Niche">
        <div className="flex flex-wrap gap-1.5 pt-1">
          {form.required_niche.map((n) => (
            <Badge key={n} variant="secondary">{n}</Badge>
          ))}
        </div>
      </Field>
    )}

    {form.deliverables.length > 0 && (
      <Field label="Deliverables">
        <ul className="list-disc list-inside font-normal text-sm space-y-1 pt-1">
          {form.deliverables.map((d, i) => <li key={i}>{d}</li>)}
        </ul>
      </Field>
    )}

    <Field label="Visibility">{form.is_public ? "Public" : "Private (invite-only)"}</Field>
  </div>
);

export default CampaignStepReview;
