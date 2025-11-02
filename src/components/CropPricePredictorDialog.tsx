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
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { t } = useLanguage();

  const handlePredict = async () => {
    if (!selectedCrop || !selectedState) {
      toast({
        title: t('toast.missingInfo'),
        description: t('toast.selectCropState'),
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
        title: t('common.error'),
        description: t('toast.predictionError'),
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
            {t('cropPredictor.title')}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>🌾 {t('cropPredictor.title')}</DialogTitle>
          <DialogDescription>
            {t('cropPredictor.subtitle')}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="crop">{t('cropPredictor.crop')}</Label>
            <Select value={selectedCrop} onValueChange={setSelectedCrop}>
              <SelectTrigger id="crop">
                <SelectValue placeholder={t('cropPredictor.selectCrop')} />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(cropMap).map((crop) => (
                  <SelectItem key={crop} value={crop}>
                    {t(`crop.${crop}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="state">{t('cropPredictor.state')}</Label>
            <Select value={selectedState} onValueChange={setSelectedState}>
              <SelectTrigger id="state">
                <SelectValue placeholder={t('cropPredictor.selectState')} />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(stateMap).map((state) => (
                  <SelectItem key={state} value={state}>
                    {t(`state.${state}`)}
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
            {isLoading ? t('cropPredictor.predicting') : t('cropPredictor.getPredictedPrice')}
          </Button>

          {predictedPrice !== null && (
            <div className="p-4 bg-accent rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">{t('cropPredictor.predictedPrice')}</p>
              <p className="text-2xl font-bold text-primary">
                ₹{predictedPrice.toFixed(2)} {t('cropPredictor.perQuintal')}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CropPricePredictorDialog;
