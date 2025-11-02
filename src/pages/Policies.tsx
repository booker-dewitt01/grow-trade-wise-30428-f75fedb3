import { Shield, AlertTriangle, CheckCircle2, Scale } from "lucide-react";
import NavigationBar from "@/components/NavigationBar";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

const Policies = () => {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-gradient-hero mb-4 shadow-soft">
              <Shield className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-3">{t('policies.title')}</h1>
            <p className="text-lg text-muted-foreground">
              {t('policies.subtitle')}
            </p>
          </div>

          <div className="space-y-6">
            <Card className="p-8 bg-gradient-card shadow-soft rounded-2xl border-border">
              <div className="flex items-start gap-4 mb-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Scale className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-foreground mb-3">{t('policies.generalRules')}</h2>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.rule1')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.rule2')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.rule3')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.rule4')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.rule5')}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-8 bg-gradient-card shadow-soft rounded-2xl border-border">
              <div className="flex items-start gap-4 mb-4">
                <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-foreground mb-3">{t('policies.penaltySystem')}</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-2">{t('policies.forFarmers')}</h3>
                      <ul className="space-y-2 text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>{t('policies.farmerPenalty1')}</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>{t('policies.farmerPenalty2')}</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>{t('policies.farmerPenalty3')}</span>
                        </li>
                      </ul>
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-2">{t('policies.forBidders')}</h3>
                      <ul className="space-y-2 text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>{t('policies.bidderPenalty1')}</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>{t('policies.bidderPenalty2')}</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>{t('policies.bidderPenalty3')}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-8 bg-gradient-card shadow-soft rounded-2xl border-border">
              <div className="flex items-start gap-4 mb-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-foreground mb-3">{t('policies.ratingSystem')}</h2>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.ratingDesc1')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.ratingDesc2')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.ratingDesc3')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.ratingDesc4')}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-8 bg-gradient-card shadow-soft rounded-2xl border-border">
              <div className="flex items-start gap-4 mb-4">
                <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-foreground mb-3">{t('policies.privacySecurity')}</h2>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.privacy1')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.privacy2')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.privacy3')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{t('policies.privacy4')}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <div className="text-center pt-8">
              <p className="text-muted-foreground">
                {t('policies.lastUpdated')}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {t('policies.contactSupport')}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Policies;
