import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const stateMap: Record<string, number> = {
  "Andhra Pradesh": 0,
  "Assam": 1,
  "Bihar": 2,
  "Gujarat": 3,
  "Haryana": 4,
  "Maharashtra": 5,
  "Punjab": 6,
  "Rajasthan": 7,
  "Tamil Nadu": 8,
  "Uttar Pradesh": 9,
  "West Bengal": 10
};

const cropMap: Record<string, number> = {
  "Arhar (Tur Dal)": 0,
  "Bajra": 1,
  "Barje": 2,
  "Barley": 3,
  "Chillies": 4,
  "Coconut": 5,
  "Cotton": 6,
  "Groundnut": 7,
  "Jowar": 8,
  "Jower": 9,
  "Maize": 10,
  "Onion": 11,
  "Potato": 12,
  "Ragi": 13,
  "Rice": 14,
  "Soyabean": 15,
  "Tomato": 16,
  "Turmeric": 17,
  "Wheat": 18
};

interface CropPricePredictorDialogProps {
  trigger?: React.ReactNode;
}

const CropPricePredictorDialog = ({ trigger }: CropPricePredictorDialogProps) => {
  const [selectedCrop, setSelectedCrop] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");
  const [predictedPrice, setPredictedPrice] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handlePredict = async () => {
    if (!selectedCrop || !selectedState) {
      toast({
        title: "Missing Information",
        description: "Please select both crop and state.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    setPredictedPrice(null);

    try {
      const response = await fetch("https://devrajsaini-pricecrop.hf.space/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feature1: stateMap[selectedState],
          feature2: cropMap[selectedCrop]
        })
      });

      if (!response.ok) {
        throw new Error("Failed to get prediction");
      }

      const data = await response.json();
      const price = Math.abs(data.predicted_price);
      setPredictedPrice(price);
    } catch (error) {
      console.error("Prediction error:", error);
      toast({
        title: "Error",
        description: "Failed to get price prediction. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gap-2 bg-primary hover:bg-primary-dark">
            <TrendingUp className="h-4 w-4" />
            Crop Price Predictor
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>🌾 Crop Price Predictor</DialogTitle>
          <DialogDescription>
            Select your crop and state to get the predicted market price.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="crop">Crop</Label>
            <Select value={selectedCrop} onValueChange={setSelectedCrop}>
              <SelectTrigger id="crop">
                <SelectValue placeholder="Select a crop" />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(cropMap).map((crop) => (
                  <SelectItem key={crop} value={crop}>
                    {crop}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="state">State</Label>
            <Select value={selectedState} onValueChange={setSelectedState}>
              <SelectTrigger id="state">
                <SelectValue placeholder="Select a state" />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(stateMap).map((state) => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handlePredict}
            disabled={isLoading || !selectedCrop || !selectedState}
            className="w-full"
          >
            {isLoading ? "Predicting..." : "Get Predicted Price"}
          </Button>

          {predictedPrice !== null && (
            <div className="p-4 bg-accent rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">Predicted Price</p>
              <p className="text-2xl font-bold text-primary">
                ₹{predictedPrice.toFixed(2)} per quintal
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CropPricePredictorDialog;
