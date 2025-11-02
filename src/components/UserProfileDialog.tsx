import { User, Mail, Phone, MapPin, Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import RatingDisplay from "./RatingDisplay";
import { useLanguage } from "@/contexts/LanguageContext";

interface UserProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: {
    name: string;
    photo?: string;
    location: string;
    rating: number;
    contact: string;
    email?: string;
    totalDeals?: number;
  };
}

const UserProfileDialog = ({ open, onOpenChange, user }: UserProfileDialogProps) => {
  const { t } = useLanguage();
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('userProfile.title')}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-6">
          <Avatar className="h-24 w-24 border-4 border-primary/20">
            <AvatarImage src={user.photo} />
            <AvatarFallback className="bg-primary/10 text-primary text-2xl">
              {user.name?.split(' ').map(n => n[0]).join('') || 'U'}
            </AvatarFallback>
          </Avatar>

          <div className="text-center">
            <h3 className="text-2xl font-semibold text-foreground mb-2">
              {user.name}
            </h3>
            <RatingDisplay rating={user.rating} size="lg" />
            {user.totalDeals !== undefined && (
              <p className="text-sm text-muted-foreground mt-2">
                {user.totalDeals} {t('userProfile.dealsCompleted')}
              </p>
            )}
          </div>

          <div className="w-full space-y-3 mt-4">
            <div className="flex items-center gap-3 p-3 bg-background/50 rounded-xl">
              <MapPin className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm text-muted-foreground">{t('userProfile.location')}</p>
                <p className="font-medium text-foreground">{t(`state.${user.location}`)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-background/50 rounded-xl">
              <Phone className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm text-muted-foreground">{t('userProfile.contact')}</p>
                <p className="font-medium text-foreground">{user.contact}</p>
              </div>
            </div>

            {user.email && (
              <div className="flex items-center gap-3 p-3 bg-background/50 rounded-xl">
                <Mail className="h-5 w-5 text-primary flex-shrink-0" />
                <div>
                  <p className="text-sm text-muted-foreground">{t('userProfile.email')}</p>
                  <p className="font-medium text-foreground">{user.email}</p>
                </div>
              </div>
            )}
          </div>

          <Badge className="bg-primary/10 text-primary">
            <Star className="h-3 w-3 mr-1 fill-primary" />
            {t('userProfile.verifiedUser')}
          </Badge>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UserProfileDialog;
