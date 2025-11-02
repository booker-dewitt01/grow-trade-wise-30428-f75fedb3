import { User, MapPin, Phone, Mail, Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import RatingDisplay from "@/components/RatingDisplay";
import { useLanguage } from "@/contexts/LanguageContext";

interface FarmerProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farmer: {
    name: string;
    photo?: string;
    location: string;
    rating: number;
    contact: string;
    email: string;
    totalDeals?: number;
  };
}

const FarmerProfileDialog = ({ open, onOpenChange, farmer }: FarmerProfileDialogProps) => {
  const { t } = useLanguage();
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-gradient-card rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">{t('farmerProfile.title')}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20 border-2 border-primary">
              <AvatarImage src={farmer.photo} alt={farmer.name} />
              <AvatarFallback className="bg-primary/10 text-primary text-xl">
                {farmer.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-foreground">{farmer.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{t(`state.${farmer.location}`)}</span>
              </div>
              <div className="mt-2">
                <RatingDisplay rating={farmer.rating} size="sm" />
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-border">
            <div className="flex items-center gap-3 text-sm">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Phone className="h-4 w-4 text-primary" />
              </div>
              <span className="text-foreground">{farmer.contact}</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Mail className="h-4 w-4 text-primary" />
              </div>
              <span className="text-foreground">{farmer.email}</span>
            </div>

            {farmer.totalDeals && (
              <div className="flex items-center gap-3 text-sm">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Star className="h-4 w-4 text-primary" />
                </div>
                <span className="text-foreground">{farmer.totalDeals} {t('farmerProfile.successfulDeals')}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-4">
            <Badge className="bg-primary/10 text-primary border-primary/20">
              {t('farmerProfile.verifiedFarmer')}
            </Badge>
            <Badge variant="outline" className="border-border">
              {t('farmerProfile.activeSeller')}
            </Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FarmerProfileDialog;
