import { Shield, AlertTriangle, CheckCircle2, Scale } from "lucide-react";
import NavigationBar from "@/components/NavigationBar";
import { Card } from "@/components/ui/card";

const Policies = () => {
  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-gradient-hero mb-4 shadow-soft">
              <Shield className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-3">Platform Policies</h1>
            <p className="text-lg text-muted-foreground">
              Our commitment to transparency and fair trading
            </p>
          </div>

          <div className="space-y-6">
            <Card className="p-8 bg-gradient-card shadow-soft rounded-2xl border-border">
              <div className="flex items-start gap-4 mb-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Scale className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-foreground mb-3">General Rules</h2>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>All users must provide accurate and truthful information during registration</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Farmers must list crops with accurate details including type, quality, and quantity</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Minimum listing quantity: 50 kg for farmers</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Minimum bidding quantity: 40 kg for bidders</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>All transactions must be completed within the platform's framework</span>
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
                  <h2 className="text-2xl font-semibold text-foreground mb-3">Penalty System</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-2">For Farmers:</h3>
                      <ul className="space-y-2 text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>Cancelling an accepted bid will result in a penalty that lowers your recommendation rating</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>Multiple cancellations may lead to temporary account suspension</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>Providing false crop information results in immediate penalties</span>
                        </li>
                      </ul>
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-2">For Bidders:</h3>
                      <ul className="space-y-2 text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>Cancelling an accepted deal will incur a penalty and affect your rating</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>Repeated cancellations may result in limited bidding privileges</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive font-bold">•</span>
                          <span>Placing non-serious bids is strictly prohibited</span>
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
                  <h2 className="text-2xl font-semibold text-foreground mb-3">Rating System</h2>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Ratings are based on successful transactions, reliability, and quality of products/services</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Higher ratings improve visibility in AI recommendations</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Ratings update automatically based on completed transactions and user behavior</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Users can rebuild their ratings through consistent positive behavior</span>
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
                  <h2 className="text-2xl font-semibold text-foreground mb-3">Privacy & Security</h2>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>All personal information is encrypted and stored securely</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Contact details are shared only after mutual agreement on deals</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>We never share your data with third parties without consent</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Users can request data deletion at any time</span>
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <div className="text-center pt-8">
              <p className="text-muted-foreground">
                Last updated: October 2025
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                For questions or concerns, please contact our support team
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Policies;
