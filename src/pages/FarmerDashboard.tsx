import { useState } from "react";
import { Plus, Edit2, Trash2, Eye } from "lucide-react";
import NavigationBar from "@/components/NavigationBar";
import ChatbotWidget from "@/components/ChatbotWidget";
import RatingDisplay from "@/components/RatingDisplay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

const FarmerDashboard = () => {
  const [crops] = useState([
    {
      id: 1,
      name: "Organic Wheat",
      quantity: "500 kg",
      expectedPrice: "₹25,000",
      quality: "Grade A",
      bids: 3,
    },
    {
      id: 2,
      name: "Basmati Rice",
      quantity: "1000 kg",
      expectedPrice: "₹60,000",
      quality: "Premium",
      bids: 5,
    },
  ]);

  const farmerRating = 4.7;

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-foreground">Farmer Dashboard</h1>
            <RatingDisplay rating={farmerRating} size="lg" />
          </div>
          <p className="text-muted-foreground">Manage your crops and view incoming bids</p>
        </div>

        <Tabs defaultValue="crops" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-muted rounded-full p-1">
            <TabsTrigger value="crops" className="rounded-full">My Crops</TabsTrigger>
            <TabsTrigger value="bids" className="rounded-full">Bids</TabsTrigger>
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
                      Quantity: <span className="font-medium text-foreground">{crop.quantity}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Expected: <span className="font-medium text-primary">{crop.expectedPrice}</span>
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
            <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
              <p className="text-muted-foreground">
                Bids will appear here once bidders place offers on your crops
              </p>
            </Card>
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
