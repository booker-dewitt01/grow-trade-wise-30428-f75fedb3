import { useState } from "react";
import { Search, Filter, MapPin } from "lucide-react";
import NavigationBar from "@/components/NavigationBar";
import ChatbotWidget from "@/components/ChatbotWidget";
import RatingDisplay from "@/components/RatingDisplay";
import BidDialog from "@/components/BidDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const BidderDashboard = () => {
  const [bidDialogOpen, setBidDialogOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  
  const [crops] = useState([
    {
      id: 1,
      name: "Organic Wheat",
      quantity: "500 kg",
      expectedPrice: "₹25,000",
      quality: "Grade A",
      location: "Punjab",
      farmerRating: 4.7,
    },
    {
      id: 2,
      name: "Basmati Rice",
      quantity: "1000 kg",
      expectedPrice: "₹60,000",
      quality: "Premium",
      location: "Haryana",
      farmerRating: 4.9,
    },
    {
      id: 3,
      name: "Red Lentils",
      quantity: "300 kg",
      expectedPrice: "₹18,000",
      quality: "Grade B",
      location: "Rajasthan",
      farmerRating: 4.5,
    },
  ]);

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Bidder Dashboard</h1>
          <p className="text-muted-foreground">Browse crops and place smart bids</p>
        </div>

        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted rounded-full p-1">
            <TabsTrigger value="browse" className="rounded-full">Browse Crops</TabsTrigger>
            <TabsTrigger value="mybids" className="rounded-full">My Bids</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search crops..."
                  className="pl-10 rounded-full border-border"
                />
              </div>
              <Button variant="outline" className="rounded-full">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {crops.map((crop) => (
                <Card
                  key={crop.id}
                  className="p-6 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-semibold text-foreground">{crop.name}</h3>
                    <Badge className="bg-primary text-primary-foreground">
                      {crop.quality}
                    </Badge>
                  </div>

                  <div className="space-y-3 mb-4">
                    <p className="text-sm text-muted-foreground">
                      Quantity: <span className="font-medium text-foreground">{crop.quantity}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Expected: <span className="font-medium text-primary">{crop.expectedPrice}</span>
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span>{crop.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Farmer:</span>
                      <RatingDisplay rating={crop.farmerRating} size="sm" />
                    </div>
                  </div>

                  <Button 
                    className="w-full rounded-full bg-primary hover:bg-primary-dark transition-smooth"
                    onClick={() => {
                      setSelectedCrop(crop);
                      setBidDialogOpen(true);
                    }}
                  >
                    Place Bid
                  </Button>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="mybids" className="space-y-4">
            <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
              <p className="text-muted-foreground">
                Your placed bids will appear here
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <ChatbotWidget />
      
      {selectedCrop && (
        <BidDialog
          open={bidDialogOpen}
          onOpenChange={setBidDialogOpen}
          crop={selectedCrop}
        />
      )}
    </div>
  );
};

export default BidderDashboard;
