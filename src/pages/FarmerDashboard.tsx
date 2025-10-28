import { useState } from "react";
import { Plus, Edit2, Trash2, Eye, FileText, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "@/components/NavigationBar";
import ChatbotWidget from "@/components/ChatbotWidget";
import CropPricePredictorDialog from "@/components/CropPricePredictorDialog";
import RatingDisplay from "@/components/RatingDisplay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const FarmerDashboard = () => {
  const navigate = useNavigate();
  const [crops] = useState([
    {
      id: 1,
      name: "Organic Wheat",
      crop: "Wheat",
      type: "Hard Wheat",
      stock: 5,
      expectedPrice: "₹2,500",
      quality: "Grade A",
      bids: 3,
    },
    {
      id: 2,
      name: "Basmati Rice",
      crop: "Rice",
      type: "Basmati",
      stock: 10,
      expectedPrice: "₹6,000",
      quality: "Premium",
      bids: 5,
    },
  ]);

  const [bidsReceived] = useState([
    {
      id: 1,
      cropName: "Organic Wheat",
      bidderName: "Raj Traders",
      bidderPhoto: "",
      bidderLocation: "Delhi",
      bidderContact: "+91 98765 43210",
      bidderRating: 4.6,
      amount: "₹26,000",
      quantity: "500 kg",
      status: "pending",
    },
    {
      id: 2,
      cropName: "Basmati Rice",
      bidderName: "Mumbai Wholesale",
      bidderPhoto: "",
      bidderLocation: "Mumbai",
      bidderContact: "+91 98765 43211",
      bidderRating: 4.8,
      amount: "₹62,000",
      quantity: "800 kg",
      status: "pending",
    },
  ]);

  const farmerRating = 4.7;

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-4xl font-bold text-foreground">Farmer Dashboard</h1>
              <p className="text-muted-foreground mt-1">Manage your crops and view incoming bids</p>
            </div>
            <div className="flex items-center gap-4">
              <RatingDisplay rating={farmerRating} size="lg" />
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

        <Tabs defaultValue="crops" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-muted rounded-full p-1">
            <TabsTrigger value="crops" className="rounded-full">My Crops</TabsTrigger>
            <TabsTrigger value="bids" className="rounded-full">
              Bids Received
              {bidsReceived.length > 0 && (
                <Badge className="ml-2 bg-primary text-primary-foreground">{bidsReceived.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="deals" className="rounded-full">My Deals</TabsTrigger>
          </TabsList>

          <TabsContent value="crops" className="space-y-4">
            <div className="flex justify-end mb-4">
              <Button className="rounded-full bg-primary hover:bg-primary-dark transition-smooth shadow-soft">
                <Plus className="h-4 w-4 mr-2" />
                Add New Crop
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

                  <div className="space-y-2 mb-4">
                    <p className="text-sm text-muted-foreground">
                      Crop: <span className="font-medium text-foreground">{crop.crop}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Type: <span className="font-medium text-foreground">{crop.type}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Stock: <span className="font-medium text-foreground">{crop.stock} quintal</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Expected: <span className="font-medium text-primary">{crop.expectedPrice}/quintal</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Bids: <span className="font-medium text-foreground">{crop.bids}</span>
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 rounded-full">
                      <Edit2 className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 rounded-full">
                      <Eye className="h-3 w-3 mr-1" />
                      View Bids
                    </Button>
                    <Button variant="outline" size="sm" className="rounded-full text-destructive hover:text-destructive">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="bids" className="space-y-4">
            <div className="flex items-center gap-3 mb-6 p-4 bg-primary/5 rounded-2xl border border-primary/20">
              <AlertTriangle className="h-5 w-5 text-primary" />
              <p className="text-sm text-muted-foreground">
                Cancelling an accepted bid will result in a penalty that lowers your recommendation rating
              </p>
            </div>

            {bidsReceived.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">
                  Bids will appear here once bidders place offers on your crops
                </p>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {bidsReceived.map((bid) => (
                  <Card
                    key={bid.id}
                    className="p-6 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-semibold text-foreground">{bid.cropName}</h3>
                      <Badge className="bg-primary/10 text-primary">New</Badge>
                    </div>

                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
                      <Avatar className="h-12 w-12 border-2 border-primary/20">
                        <AvatarImage src={bid.bidderPhoto} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {bid.bidderName.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{bid.bidderName}</p>
                        <p className="text-sm text-muted-foreground">{bid.bidderLocation}</p>
                        <RatingDisplay rating={bid.bidderRating} size="sm" />
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-muted-foreground">
                        Bid Amount: <span className="font-semibold text-primary text-lg">{bid.amount}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Quantity: <span className="font-medium text-foreground">{bid.quantity}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Contact: <span className="font-medium text-foreground">{bid.bidderContact}</span>
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button className="flex-1 rounded-full bg-primary hover:bg-primary-dark">
                        Accept Bid
                      </Button>
                      <Button variant="outline" className="flex-1 rounded-full">
                        Decline
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="deals" className="space-y-4">
            <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
              <p className="text-muted-foreground">
                Your completed and ongoing deals will appear here
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <ChatbotWidget />
    </div>
  );
};

export default FarmerDashboard;
