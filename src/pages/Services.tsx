import NavigationBar from "@/components/NavigationBar";
import ChatbotWidget from "@/components/ChatbotWidget";
import CropPricePredictorDialog from "@/components/CropPricePredictorDialog";
import { Card } from "@/components/ui/card";
import { MessageCircle, TrendingUp } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const Services = () => {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-2 sm:px-4 pt-24 pb-12">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">{t('services.title')}</h1>
          <p className="text-muted-foreground text-base sm:text-lg">
            {t('services.subtitle')}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
          <Card className="p-6 sm:p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 mx-auto">
              <MessageCircle className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-semibold mb-3 text-foreground text-center">
              {t('services.chatbot.title')}
            </h2>
            <p className="text-muted-foreground text-center mb-6">
              {t('services.chatbot.desc')}
            </p>
          </Card>

          <Card className="p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
            <div className="h-16 w-16 rounded-full bg-secondary/10 flex items-center justify-center mb-6 mx-auto">
              <TrendingUp className="h-8 w-8 text-secondary" />
            </div>
            <h2 className="text-2xl font-semibold mb-3 text-foreground text-center">
              {t('services.predictor.title')}
            </h2>
            <p className="text-muted-foreground text-center mb-6">
              {t('services.predictor.desc')}
            </p>
            <div className="flex justify-center">
              <CropPricePredictorDialog />
            </div>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <Card className="p-6 bg-gradient-card shadow-soft rounded-2xl border-border max-w-2xl mx-auto">
            <h3 className="text-xl font-semibold text-foreground mb-2">
              {t('services.more.title')}
            </h3>
            <p className="text-muted-foreground">
              {t('services.more.desc')}
            </p>
          </Card>
        </div>
      </main>

      <ChatbotWidget />
    </div>
  );
};

export default Services;
