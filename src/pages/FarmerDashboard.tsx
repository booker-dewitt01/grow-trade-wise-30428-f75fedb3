import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Eye, FileText, AlertTriangle, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "@/components/NavigationBar";
import ChatbotWidget from "@/components/ChatbotWidget";
import CropPricePredictorDialog from "@/components/CropPricePredictorDialog";
import CropFormDialog from "@/components/CropFormDialog";
import RatingDisplay from "@/components/RatingDisplay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const FarmerDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [crops, setCrops] = useState<any[]>([]);
  const [bidsReceived, setBidsReceived] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  const [farmerRating, setFarmerRating] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchCrops();
      fetchBids();
      fetchDeals();
      fetchFarmerRating();
    }
  }, [user]);

  const fetchCrops = async () => {
    try {
      const { data, error } = await supabase
        .from("crops")
        .select("*")
        .eq("farmer_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCrops(data || []);
    } catch (error: any) {
      console.error("Error fetching crops:", error);
      toast.error("Failed to load crops");
    } finally {
      setLoading(false);
    }
  };

  const fetchBids = async () => {
    try {
      const { data: cropsData } = await supabase
        .from("crops")
        .select("id")
        .eq("farmer_id", user?.id);

      if (!cropsData?.length) {
        setBidsReceived([]);
        return;
      }

      const cropIds = cropsData.map(c => c.id);

      const { data, error } = await supabase
        .from("bids")
        .select(`
          *,
          crop:crops(name),
          bidder:profiles!bids_bidder_id_fkey(name, contact_number, location_state, recommendation_rating)
        `)
        .in("crop_id", cropIds)
        .eq("status", "placed")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setBidsReceived(data || []);
    } catch (error: any) {
      console.error("Error fetching bids:", error);
      toast.error("Failed to load bids");
    }
  };

  const fetchDeals = async () => {
    try {
      const { data, error } = await supabase
        .from("deals")
        .select(`
          *,
          crop:crops(name),
          bidder:profiles!deals_bidder_id_fkey(name, contact_number, location_state)
        `)
        .eq("farmer_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDeals(data || []);
    } catch (error: any) {
      console.error("Error fetching deals:", error);
    }
  };

  const fetchFarmerRating = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("recommendation_rating")
        .eq("id", user?.id)
        .single();

      if (error) throw error;
      setFarmerRating(data?.recommendation_rating || 5.0);
    } catch (error: any) {
      console.error("Error fetching rating:", error);
    }
  };

  const handleDeleteCrop = async (cropId: string) => {
    if (!confirm("Are you sure you want to delete this crop?")) return;

    try {
      const { error } = await supabase
        .from("crops")
        .update({ status: "cancelled" })
        .eq("id", cropId);

      if (error) throw error;
      toast.success("Crop deleted successfully");
      fetchCrops();
    } catch (error: any) {
      console.error("Error deleting crop:", error);
      toast.error("Failed to delete crop");
    }
  };

  const handleAcceptBid = async (bidId: string) => {
    try {
      const response = await supabase.functions.invoke("accept-bid", {
        body: { bid_id: bidId },
      });

      if (response.error) throw response.error;
      
      toast.success("Bid accepted successfully!");
      fetchBids();
      fetchCrops();
      fetchDeals();
    } catch (error: any) {
      console.error("Error accepting bid:", error);
      toast.error(error.message || "Failed to accept bid");
    }
  };

  const handleRejectBid = async (bidId: string) => {
    try {
      const response = await supabase.functions.invoke("reject-bid", {
        body: { bid_id: bidId },
      });

      if (response.error) throw response.error;
      
      toast.success("Bid rejected");
      fetchBids();
    } catch (error: any) {
      console.error("Error rejecting bid:", error);
      toast.error(error.message || "Failed to reject bid");
    }
  };

  const handleCompleteDeal = async (dealId: string) => {
    try {
      const response = await supabase.functions.invoke("complete-deal", {
        body: { deal_id: dealId },
      });

      if (response.error) throw response.error;
      
      toast.success("Deal marked as completed!");
      fetchDeals();
    } catch (error: any) {
      console.error("Error completing deal:", error);
      toast.error(error.message || "Failed to complete deal");
    }
  };

  const handleCancelDeal = async (dealId: string) => {
    if (!confirm("Cancelling an accepted deal will result in a penalty. Continue?")) return;

    try {
      const response = await supabase.functions.invoke("cancel-deal", {
        body: { deal_id: dealId },
      });

      if (response.error) throw response.error;
      
      toast.success("Deal cancelled");
      fetchDeals();
      fetchCrops();
    } catch (error: any) {
      console.error("Error cancelling deal:", error);
      toast.error(error.message || "Failed to cancel deal");
    }
  };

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
              <Button 
                className="rounded-full bg-primary hover:bg-primary-dark transition-smooth shadow-soft"
                onClick={() => {
                  setSelectedCrop(null);
                  setCropDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New Crop
              </Button>
            </div>

            {loading ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">Loading crops...</p>
              </Card>
            ) : crops.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">No crops listed yet. Add your first crop to get started!</p>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {crops.map((crop) => (
                  <Card
                    key={crop.id}
                    className="p-6 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-semibold text-foreground">{crop.name}</h3>
                      <Badge className="bg-primary text-primary-foreground">
                        {crop.quality_details?.grade || "Standard"}
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-muted-foreground">
                        Type: <span className="font-medium text-foreground">{crop.type}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Stock: <span className="font-medium text-foreground">{crop.stock_quintal} quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Expected: <span className="font-medium text-primary">₹{crop.expected_price_per_quintal}/quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Location: <span className="font-medium text-foreground">{crop.location_state}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Status: <span className="font-medium text-foreground capitalize">{crop.status}</span>
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 rounded-full"
                        onClick={() => {
                          setSelectedCrop(crop);
                          setCropDialogOpen(true);
                        }}
                      >
                        <Edit2 className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-full text-destructive hover:text-destructive"
                        onClick={() => handleDeleteCrop(crop.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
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

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-muted-foreground">
                        Bid Amount: <span className="font-semibold text-primary text-lg">₹{bid.bid_amount_per_quintal}/quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Quantity: <span className="font-medium text-foreground">{bid.bid_quantity_quintal} quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Total: <span className="font-semibold text-primary">₹{(bid.bid_amount_per_quintal * bid.bid_quantity_quintal).toFixed(2)}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Contact: <span className="font-medium text-foreground">{bid.bidder?.contact_number}</span>
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
                        onClick={() => handleAcceptBid(bid.id)}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Accept
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1 rounded-full"
                        onClick={() => handleRejectBid(bid.id)}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Decline
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="deals" className="space-y-4">
            {deals.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">
                  Your completed and ongoing deals will appear here
                </p>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {deals.map((deal) => (
                  <Card
                    key={deal.id}
                    className="p-6 bg-gradient-card shadow-soft rounded-2xl border-border"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{deal.crop?.name}</h3>
                        <p className="text-sm text-muted-foreground">with {deal.bidder?.name}</p>
                      </div>
                      <Badge className={
                        deal.status === "completed" ? "bg-green-500/10 text-green-500" :
                        deal.status === "cancelled" ? "bg-red-500/10 text-red-500" :
                        "bg-primary/10 text-primary"
                      }>
                        {deal.status}
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-muted-foreground">
                        Quantity: <span className="font-medium text-foreground">{deal.quantity_quintal} quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Price: <span className="font-semibold text-primary">₹{deal.agreed_price_per_quintal}/quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Total: <span className="font-semibold text-primary">₹{(deal.agreed_price_per_quintal * deal.quantity_quintal).toFixed(2)}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Contact: <span className="font-medium text-foreground">{deal.bidder?.contact_number}</span>
                      </p>
                      {deal.penalty_amount > 0 && (
                        <p className="text-sm text-destructive">
                          Penalty: ₹{deal.penalty_amount} ({deal.penalty_applied_to})
                        </p>
                      )}
                    </div>

                    {deal.status === "pending" && (
                      <div className="flex gap-2">
                        <Button 
                          className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
                          onClick={() => handleCompleteDeal(deal.id)}
                        >
                          Mark Complete
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 rounded-full text-destructive"
                          onClick={() => handleCancelDeal(deal.id)}
                        >
                          Cancel Deal
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <ChatbotWidget />
      
      <CropFormDialog
        open={cropDialogOpen}
        onOpenChange={setCropDialogOpen}
        crop={selectedCrop}
        onSuccess={fetchCrops}
      />
    </div>
  );
};

export default FarmerDashboard;
