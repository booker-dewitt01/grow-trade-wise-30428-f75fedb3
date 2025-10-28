import { useState } from "react";
import { Search, Filter, MapPin, FileText, AlertTriangle, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "@/components/NavigationBar";
import ChatbotWidget from "@/components/ChatbotWidget";
import CropPricePredictorDialog from "@/components/CropPricePredictorDialog";
import RatingDisplay from "@/components/RatingDisplay";
import BidDialog from "@/components/BidDialog";
import FarmerProfileDialog from "@/components/FarmerProfileDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const BidderDashboard = () => {
  const navigate = useNavigate();
  const [bidDialogOpen, setBidDialogOpen] = useState(false);
  const [farmerProfileOpen, setFarmerProfileOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  const [selectedFarmer, setSelectedFarmer] = useState<any>(null);
  
  const [crops] = useState([
    {
      id: 1,
      name: "Organic Wheat",
      crop: "Wheat",
      type: "Hard Wheat",
      stock: 5,
      expectedPrice: "₹2,500",
      quality: "Grade A",
      location: "Punjab",
      farmerName: "Ramesh Kumar",
      farmerRating: 4.7,
      farmerContact: "+91 98765 12345",
      farmerEmail: "ramesh@example.com",
      isRecommended: true,
    },
    {
      id: 2,
      name: "Basmati Rice",
      crop: "Rice",
      type: "Basmati",
      stock: 10,
      expectedPrice: "₹6,000",
      quality: "Premium",
      location: "Haryana",
      farmerName: "Suresh Patel",
      farmerRating: 4.9,
      farmerContact: "+91 98765 12346",
      farmerEmail: "suresh@example.com",
      isRecommended: true,
    },
    {
      id: 3,
      name: "Red Lentils",
      crop: "Lentils",
      type: "Masoor Dal",
      stock: 3,
      expectedPrice: "₹1,800",
      quality: "Grade B",
      location: "Rajasthan",
      farmerName: "Vijay Singh",
      farmerRating: 4.5,
      farmerContact: "+91 98765 12347",
      farmerEmail: "vijay@example.com",
      isRecommended: false,
    },
  ]);

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">Bidder Dashboard</h1>
              <p className="text-muted-foreground">Browse crops and place smart bids</p>
            </div>
            <div className="flex items-center gap-3">
              <CropPricePredictorDialog />
              <Button 
                variant="outline" 
                className="rounded-full"
                onClick={() => navigate("/policies")}
              >
                <FileText className="h-4 w-4 mr-2" />
                Policies
              </Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted rounded-full p-1">
            <TabsTrigger value="browse" className="rounded-full">Browse Crops</TabsTrigger>
            <TabsTrigger value="mybids" className="rounded-full">My Bids</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            <div className="flex items-center gap-3 mb-6 p-4 bg-primary/5 rounded-2xl border border-primary/20">
              <AlertTriangle className="h-5 w-5 text-primary" />
              <p className="text-sm text-muted-foreground">
                Minimum bid quantity: 40 kg. Cancelling an accepted deal will result in penalties.
              </p>
            </div>

            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search crops by name..."
                  className="pl-10 rounded-full border-border"
                />
              </div>
              <Button variant="outline" className="rounded-full">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>

            <div className="mb-4">
              <h2 className="text-2xl font-semibold text-foreground mb-2">🌟 AI Recommended for You</h2>
              <p className="text-sm text-muted-foreground">Based on your preferences and market trends</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {crops.map((crop) => (
                <Card
                  key={crop.id}
                  className={`p-6 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl ${
                    crop.isRecommended ? 'border-2 border-primary/40' : 'border-border'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-foreground">{crop.name}</h3>
                      <p className="text-sm text-muted-foreground">{crop.type}</p>
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <Badge className="bg-primary text-primary-foreground">
                        {crop.quality}
                      </Badge>
                      {crop.isRecommended && (
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30 text-xs">
                          AI Pick
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <p className="text-sm text-muted-foreground">
                      Crop: <span className="font-medium text-foreground">{crop.crop}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Stock: <span className="font-medium text-foreground">{crop.stock} quintal available</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Expected: <span className="font-medium text-primary">{crop.expectedPrice}/quintal</span>
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span>{crop.location}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Farmer:</span>
                        <RatingDisplay rating={crop.farmerRating} size="sm" />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2"
                        onClick={() => {
                          setSelectedFarmer({
                            name: crop.farmerName,
                            location: crop.location,
                            rating: crop.farmerRating,
                            contact: crop.farmerContact,
                            email: crop.farmerEmail,
                            totalDeals: 25,
                          });
                          setFarmerProfileOpen(true);
                        }}
                      >
                        <User className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 rounded-full bg-primary hover:bg-primary-dark transition-smooth"
                      onClick={() => {
                        setSelectedCrop(crop);
                        setBidDialogOpen(true);
                      }}
                    >
                      Place Bid
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-full"
                      onClick={() => {
                        setSelectedFarmer({
                          name: crop.farmerName,
                          location: crop.location,
                          rating: crop.farmerRating,
                          contact: crop.farmerContact,
                          email: crop.farmerEmail,
                          totalDeals: 25,
                        });
                        setFarmerProfileOpen(true);
                      }}
                    >
                      <User className="h-4 w-4" />
                    </Button>
                  </div>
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
      
      {selectedFarmer && (
        <FarmerProfileDialog
          open={farmerProfileOpen}
          onOpenChange={setFarmerProfileOpen}
          farmer={selectedFarmer}
        />
      )}
    </div>
  );
};

export default BidderDashboard;
