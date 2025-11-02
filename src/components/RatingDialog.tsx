import { useState } from "react";
import { Star } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

interface RatingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dealId: string;
  otherPartyName: string;
  onSuccess: () => void;
}

const RatingDialog = ({ open, onOpenChange, dealId, otherPartyName, onSuccess }: RatingDialogProps) => {
  const { t } = useLanguage();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error(t('toast.selectRating'));
      return;
    }

    setLoading(true);
    try {
      const response = await supabase.functions.invoke("rate-user", {
        body: { dealId, rating },
      });

      if (response.error) throw response.error;
      
      toast.success(t('toast.ratingSubmitted'));
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      console.error("Error submitting rating:", error);
      toast.error(error.message || "Failed to submit rating");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('ratingDialog.title')} {otherPartyName}</DialogTitle>
          <DialogDescription>
            {t('ratingDialog.description')} {otherPartyName}? {t('ratingDialog.helpsBuildTrust')}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-6">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`h-10 w-10 transition-all duration-200 ${
                    star <= (hoveredRating || rating)
                      ? "fill-primary text-primary"
                      : "fill-muted text-muted-foreground"
                  }`}
                />
              </button>
            ))}
          </div>

          {rating > 0 && (
            <p className="text-sm text-muted-foreground">
              {t('ratingDialog.youSelected')} {rating} {rating !== 1 ? t('ratingDialog.stars') : t('ratingDialog.star')}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1 rounded-full"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {t('bidDialog.cancel')}
          </Button>
          <Button
            className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
            onClick={handleSubmit}
            disabled={loading || rating === 0}
          >
            {loading ? t('ratingDialog.submitting') : t('ratingDialog.submitRating')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RatingDialog;
