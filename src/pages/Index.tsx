import { useNavigate } from "react-router-dom";
import { Sprout, Users, TrendingUp, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import heroImage from "@/assets/hero-farmland.jpg";

const Index = () => {
  const navigate = useNavigate();
  const { t, language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Language Toggle Button */}
      <div className="fixed top-6 right-6 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleLanguage}
          className="rounded-full bg-background/80 backdrop-blur-sm border-border hover:bg-accent shadow-soft"
        >
          <Languages className="h-5 w-5" />
        </Button>
      </div>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto animate-fade-in">
          <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-gradient-hero mb-6 shadow-hover animate-scale-in">
            <Sprout className="h-10 w-10 text-primary-foreground" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-foreground leading-tight whitespace-pre-line">
            {t('landing.hero.title')}
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            {t('landing.hero.subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              size="lg"
              onClick={() => navigate("/services")}
              className="text-lg px-8 py-6 rounded-full bg-primary hover:bg-primary-dark shadow-hover transition-all duration-300 hover:scale-105"
            >
              {t('landing.getStarted')}
            </Button>
            <Button
              size="lg"
              onClick={() => navigate("/auth")}
              variant="outline"
              className="text-lg px-8 py-6 rounded-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground shadow-soft transition-all duration-300 hover:scale-105"
            >
              {t('landing.signIn')}
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-accent/20">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold text-center mb-4 text-foreground">
            {t('landing.whyChoose')}
          </h2>
          <p className="text-center text-muted-foreground mb-12 text-lg">
            {t('landing.whyChoose.subtitle')}
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <Sprout className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-foreground">{t('landing.farmers.title')}</h3>
              <p className="text-muted-foreground">
                {t('landing.farmers.desc')}
              </p>
            </Card>

            <Card className="p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
              <div className="h-14 w-14 rounded-full bg-secondary/10 flex items-center justify-center mb-6">
                <TrendingUp className="h-7 w-7 text-secondary" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-foreground">{t('landing.bidders.title')}</h3>
              <p className="text-muted-foreground">
                {t('landing.bidders.desc')}
              </p>
            </Card>

            <Card className="p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
              <div className="h-14 w-14 rounded-full bg-primary-light/10 flex items-center justify-center mb-6">
                <Users className="h-7 w-7 text-primary-light" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-foreground">{t('landing.trust.title')}</h3>
              <p className="text-muted-foreground">
                {t('landing.trust.desc')}
              </p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
