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

interface BidDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  crop: {
    name: string;
    quantity: string;
    expectedPrice: string;
    quality: string;
  };
}

const BidDialog = ({ open, onOpenChange, crop }: BidDialogProps) => {
  const [step, setStep] = useState<"enter" | "confirm">("enter");
  const [bidAmount, setBidAmount] = useState("");

  const handleNext = () => {
    if (!bidAmount || parseFloat(bidAmount) <= 0) {
      toast.error("Please enter a valid bid amount");
      return;
    }
    setStep("confirm");
  };

  const handleConfirm = () => {
    toast.success("Bid placed successfully!", {
      description: `Your bid of ₹${bidAmount} for ${crop.name} has been submitted.`,
    });
    onOpenChange(false);
    setBidAmount("");
    setStep("enter");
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
            {step === "enter" ? "Place Your Bid" : "Confirm Your Bid"}
          </DialogTitle>
          <DialogDescription>
            {step === "enter"
              ? "Enter your bid amount for this crop listing"
              : "Please review and confirm your bid details"}
          </DialogDescription>
        </DialogHeader>

        {step === "enter" ? (
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg text-foreground">{crop.name}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Quantity: {crop.quantity}</span>
                <span>•</span>
                <span>Quality: {crop.quality}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Expected Price: <span className="font-medium text-primary">{crop.expectedPrice}</span>
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bidAmount" className="text-base">
                Your Bid Amount
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="bidAmount"
                  type="number"
                  placeholder="Enter your bid"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="pl-10 text-lg rounded-full"
                  min="0"
                  step="100"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Your bid will remain hidden from other bidders
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleClose}
                className="flex-1 rounded-full"
              >
                Cancel
              </Button>
              <Button
                onClick={handleNext}
                className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
              >
                Next
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 py-4">
            <div className="bg-accent/50 p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground">Crop</span>
                <span className="font-semibold text-foreground text-right">{crop.name}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground">Quantity</span>
                <span className="font-medium text-foreground">{crop.quantity}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground">Quality</span>
                <span className="font-medium text-foreground">{crop.quality}</span>
              </div>
              <div className="h-px bg-border my-2" />
              <div className="flex justify-between items-start">
                <span className="text-sm text-muted-foreground">Your Bid</span>
                <span className="font-bold text-xl text-primary">₹{bidAmount}</span>
              </div>
            </div>

            <div className="bg-primary/10 p-3 rounded-lg">
              <p className="text-sm text-foreground">
                <Check className="inline h-4 w-4 mr-1 text-primary" />
                Your bid is confidential and will only be visible to the farmer after acceptance
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setStep("enter")}
                className="flex-1 rounded-full"
              >
                Back
              </Button>
              <Button
                onClick={handleConfirm}
                className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
              >
                Confirm Bid
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BidDialog;
