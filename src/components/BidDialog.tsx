import { useState } from "react";
import { IndianRupee, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";

interface BidDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  crop: any;
  onSuccess?: () => void;
}

const BidDialog = ({ open, onOpenChange, crop, onSuccess }: BidDialogProps) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [step, setStep] = useState<"enter" | "confirm">("enter");
  const [bidAmount, setBidAmount] = useState("");
  const [bidQuantity, setBidQuantity] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleNext = () => {
    if (!bidAmount || parseFloat(bidAmount) <= 0) {
      toast.error(t('toast.invalidBidAmount'));
      return;
    }
    if (!bidQuantity || parseFloat(bidQuantity) < 0.4) {
      toast.error(t('toast.minimumBidQuantity'));
      return;
    }
    if (parseFloat(bidQuantity) > crop.stock_quintal) {
      toast.error(`${t('toast.maxQuantity')} ${crop.stock_quintal} ${t('toast.quintal')}`);
      return;
    }
    setStep("confirm");
  };

  const handleConfirm = async () => {
    if (!user) {
      toast.error(t('toast.mustBeLoggedIn'));
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from("bids")
        .insert([{
          crop_id: crop.id,
          bidder_id: user.id,
          bid_amount_per_quintal: parseFloat(bidAmount),
          bid_quantity_quintal: parseFloat(bidQuantity),
          status: "placed",
          hidden: true,
        }]);

      if (error) throw error;

      toast.success(t('toast.bidPlaced'), {
        description: `${t('toast.bidPlacedDescription')} ₹${bidAmount}${t('toast.perQuintalFor')} ${bidQuantity} ${t('toast.quintal')} ${t('toast.hasBeenSubmitted')}`,
      });
      onSuccess?.();
      onOpenChange(false);
      setBidAmount("");
      setBidQuantity("");
      setStep("enter");
    } catch (error: any) {
      console.error("Error placing bid:", error);
      toast.error(error.message || "Failed to place bid");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setBidAmount("");
    setStep("enter");
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-gradient-card rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {step === "enter" ? t('bidDialog.placeYourBid') : t('bidDialog.confirmYourBid')}
          </DialogTitle>
          <DialogDescription>
            {step === "enter"
              ? t('bidDialog.enterBidAmount')
              : t('bidDialog.reviewConfirm')}
          </DialogDescription>
        </DialogHeader>

        {step === "enter" ? (
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg text-foreground">{t(`crop.${crop.name}`)}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{t('bidDialog.available')}: {crop.stock_quintal} {t('toast.quintal')}</span>
                <span>•</span>
                <span>{t('bidDialog.quality')}: {crop.quality_details?.grade || t('bidDialog.standard')}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {t('bidDialog.expectedPrice')}: <span className="font-medium text-primary">₹{crop.expected_price_per_quintal}/{t('toast.quintal')}</span>
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bidQuantity" className="text-base">
                {t('bidDialog.quantity')}
              </Label>
              <Input
                id="bidQuantity"
                type="number"
                placeholder={t('bidDialog.minQuantity')}
                value={bidQuantity}
                onChange={(e) => setBidQuantity(e.target.value)}
                className="text-lg rounded-full"
                min="0.4"
                max={crop.stock_quintal}
                step="0.1"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bidAmount" className="text-base">
                {t('bidDialog.yourBid')}
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="bidAmount"
                  type="number"
                  placeholder={t('bidDialog.enterBidPerQuintal')}
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="pl-10 text-lg rounded-full"
                  min="0"
                  step="100"
                />
              </div>
              {bidAmount && bidQuantity && (
                <p className="text-sm text-muted-foreground">
                  {t('bidDialog.total')}: <span className="font-semibold text-primary">₹{(parseFloat(bidAmount) * parseFloat(bidQuantity)).toFixed(2)}</span>
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {t('bidDialog.hiddenBid')}
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleClose}
                className="flex-1 rounded-full"
              >
                {t('bidDialog.cancel')}
              </Button>
              <Button
                onClick={handleNext}
                className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
              >
                {t('bidDialog.next')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 py-4">
            <div className="bg-accent/50 p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground">{t('bidDialog.crop')}</span>
                <span className="font-semibold text-foreground text-right">{t(`crop.${crop.name}`)}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground">{t('bidDialog.quantity')}</span>
                <span className="font-medium text-foreground">{bidQuantity} {t('toast.quintal')}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground">{t('bidDialog.quality')}</span>
                <span className="font-medium text-foreground">{crop.quality_details?.grade || t('bidDialog.standard')}</span>
              </div>
              <div className="h-px bg-border my-2" />
              <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground">{t('bidDialog.pricePerQuintal')}</span>
                <span className="font-bold text-lg text-primary">₹{bidAmount}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground">{t('bidDialog.totalAmount')}</span>
                <span className="font-bold text-xl text-primary">₹{(parseFloat(bidAmount) * parseFloat(bidQuantity)).toFixed(2)}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep("enter")}
                className="flex-1 rounded-full"
              >
                {t('bidDialog.back')}
              </Button>
              <Button
                onClick={handleConfirm}
                className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
                disabled={submitting}
              >
                {submitting ? t('bidDialog.placingBid') : t('bidDialog.confirmBid')}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BidDialog;
