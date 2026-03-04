import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { CheckCircle, RotateCcw, FileText, Play } from "lucide-react";

const deliverableColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  submitted: "bg-accent text-accent-foreground",
  approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  revision_requested: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  rejected: "bg-destructive/10 text-destructive",
};

interface Deliverable {
  id: string;
  title: string | null;
  file_url: string | null;
  submission_notes: string | null;
  status: string;
  submitted_at: string | null;
  brand_feedback: string | null;
}

interface Props {
  deliverable: Deliverable;
  creatorName: string;
  onApprove: (id: string) => void;
  onRequestRevision: (id: string, feedback: string) => void;
  isProcessing: boolean;
}

const isImage = (url: string) => /\.(jpe?g|png|gif|webp)/i.test(url);
const isVideo = (url: string) => /\.(mp4|mov|webm)/i.test(url);

const DeliverableReviewCard = ({ deliverable, creatorName, onApprove, onRequestRevision, isProcessing }: Props) => {
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  const handleRevisionSubmit = () => {
    if (!feedback.trim()) return;
    onRequestRevision(deliverable.id, feedback.trim());
    setRevisionOpen(false);
    setFeedback("");
  };

  return (
    <>
      <div className="rounded-xl border border-border overflow-hidden">
        {/* Media Preview */}
        {deliverable.file_url && (
          <div className="bg-muted/30 flex items-center justify-center max-h-64 overflow-hidden">
            {isImage(deliverable.file_url) ? (
              <img
                src={deliverable.file_url}
                alt={deliverable.title || "Deliverable"}
                className="max-h-64 w-full object-contain"
              />
            ) : isVideo(deliverable.file_url) ? (
              <video
                src={deliverable.file_url}
                controls
                className="max-h-64 w-full"
                preload="metadata"
              />
            ) : (
              <a
                href={deliverable.file_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-6 text-primary hover:underline"
              >
                <FileText className="h-5 w-5" />
                View file
              </a>
            )}
          </div>
        )}

        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-semibold text-foreground">{deliverable.title || "Deliverable"}</h4>
              <p className="text-xs text-muted-foreground">by {creatorName}</p>
            </div>
            <Badge className={deliverableColors[deliverable.status] || ""}>
              {deliverable.status.replace("_", " ")}
            </Badge>
          </div>

          {deliverable.submission_notes && (
            <p className="text-sm text-muted-foreground">{deliverable.submission_notes}</p>
          )}

          {deliverable.brand_feedback && (
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">Your feedback</p>
              <p className="text-sm text-foreground">{deliverable.brand_feedback}</p>
            </div>
          )}

          {deliverable.status === "submitted" && (
            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                className="gap-1.5"
                onClick={() => onApprove(deliverable.id)}
                disabled={isProcessing}
              >
                <CheckCircle className="h-3.5 w-3.5" /> Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => setRevisionOpen(true)}
                disabled={isProcessing}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Request Revision
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Revision Modal */}
      <Dialog open={revisionOpen} onOpenChange={setRevisionOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Revision</DialogTitle>
          </DialogHeader>
          <div>
            <label className="text-sm font-medium text-foreground">Feedback *</label>
            <Textarea
              placeholder="Describe what changes are needed..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevisionOpen(false)}>Cancel</Button>
            <Button onClick={handleRevisionSubmit} disabled={!feedback.trim()}>
              Send Feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DeliverableReviewCard;
