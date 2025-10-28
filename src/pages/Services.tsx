import NavigationBar from "@/components/NavigationBar";
import ChatbotWidget from "@/components/ChatbotWidget";
import CropPricePredictorDialog from "@/components/CropPricePredictorDialog";
import { Card } from "@/components/ui/card";
import { MessageCircle, TrendingUp } from "lucide-react";

const Services = () => {
  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Our Services</h1>
          <p className="text-muted-foreground text-lg">
            Access our AI-powered tools to help you make better farming decisions
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 mx-auto">
              <MessageCircle className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-semibold mb-3 text-foreground text-center">
              AI Chatbot Assistant
            </h2>
            <p className="text-muted-foreground text-center mb-6">
              Get instant answers about farming practices, crop management, and platform guidance from our AI assistant KisaanSaathi.
            </p>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Click the chat icon in the bottom right to start a conversation
              </p>
            </div>
          </Card>

          <Card className="p-8 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border">
            <div className="h-16 w-16 rounded-full bg-secondary/10 flex items-center justify-center mb-6 mx-auto">
              <TrendingUp className="h-8 w-8 text-secondary" />
            </div>
            <h2 className="text-2xl font-semibold mb-3 text-foreground text-center">
              Crop Price Predictor
            </h2>
            <p className="text-muted-foreground text-center mb-6">
              Get AI-powered price predictions for your crops based on current market trends and historical data.
            </p>
            <div className="flex justify-center">
              <CropPricePredictorDialog />
            </div>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <Card className="p-6 bg-gradient-card shadow-soft rounded-2xl border-border max-w-2xl mx-auto">
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Want to access more features?
            </h3>
            <p className="text-muted-foreground">
              Sign up to list crops, receive bids, and connect with buyers or farmers
            </p>
          </Card>
        </div>
      </main>

      <ChatbotWidget />
    </div>
  );
};

export default Services;
