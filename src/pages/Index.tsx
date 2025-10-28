import { useNavigate } from "react-router-dom";
import { Sprout, Users, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import heroImage from "@/assets/hero-farmland.jpg";
import ChatbotWidget from "@/components/ChatbotWidget";
import CropPricePredictorDialog from "@/components/CropPricePredictorDialog";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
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
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-foreground leading-tight">
            Empowering Farmers.<br />
            Connecting Bidders.<br />
            Growing Together.
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            AI-powered platform where transparency meets agriculture
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              size="lg"
              onClick={() => navigate("/signup")}
              className="text-lg px-8 py-6 rounded-full bg-primary hover:bg-primary-dark shadow-hover transition-all duration-300 hover:scale-105"
            >
              Get Started
            </Button>
            <Button
              size="lg"
              onClick={() => navigate("/login")}
              variant="outline"
              className="text-lg px-8 py-6 rounded-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground shadow-soft transition-all duration-300 hover:scale-105"
            >
              Sign In
            </Button>
            <CropPricePredictorDialog 
              trigger={
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-8 py-6 rounded-full border-2 border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground shadow-soft transition-all duration-300 hover:scale-105"
                >
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Crop Price Predictor
                </Button>
              }
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-accent/20">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold text-center mb-4 text-foreground">
            Why Choose AgriConnect?
          </h2>
          <p className="text-center text-muted-foreground mb-12 text-lg">
            Bridging the gap between farmers and buyers with AI intelligence
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <Sprout className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-foreground">For Farmers</h3>
              <p className="text-muted-foreground">
                List your crops, receive hidden bids, and get AI recommendations for optimal pricing and timing
              </p>
            </Card>

            <Card className="p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
              <div className="h-14 w-14 rounded-full bg-secondary/10 flex items-center justify-center mb-6">
                <TrendingUp className="h-7 w-7 text-secondary" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-foreground">For Bidders</h3>
              <p className="text-muted-foreground">
                Browse quality crops, place competitive bids, and discover opportunities with AI insights
              </p>
            </Card>

            <Card className="p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
              <div className="h-14 w-14 rounded-full bg-primary-light/10 flex items-center justify-center mb-6">
                <Users className="h-7 w-7 text-primary-light" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-foreground">Trust & Transparency</h3>
              <p className="text-muted-foreground">
                Rating system, secure transactions, and fair penalties ensure accountability for all
              </p>
            </Card>
          </div>
        </div>
      </section>

      <ChatbotWidget />
    </div>
  );
};

export default Index;
