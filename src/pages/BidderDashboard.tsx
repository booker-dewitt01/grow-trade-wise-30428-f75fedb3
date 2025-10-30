import { useState, useEffect } from "react";
import { Search, Filter, MapPin, FileText, AlertTriangle, User, X, Handshake } from "lucide-react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "@/components/NavigationBar";
import ChatbotWidget from "@/components/ChatbotWidget";
import CropPricePredictorDialog from "@/components/CropPricePredictorDialog";
import RatingDisplay from "@/components/RatingDisplay";
import RatingDialog from "@/components/RatingDialog";
import BidDialog from "@/components/BidDialog";
import UserProfileDialog from "@/components/UserProfileDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const BidderDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bidDialogOpen, setBidDialogOpen] = useState(false);
  const [userProfileOpen, setUserProfileOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [crops, setCrops] = useState<any[]>([]);
  const [myBids, setMyBids] = useState<any[]>([]);
  const [myDeals, setMyDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [selectedDealForRating, setSelectedDealForRating] = useState<any>(null);
  const [bidderRating, setBidderRating] = useState(0);

  useEffect(() => {
    fetchCrops();
    if (user) {
      fetchMyBids();
      fetchMyDeals();
      fetchBidderRating();
    }
  }, [user]);

  const fetchCrops = async () => {
    try {
      let query = supabase
        .from("crops")
        .select(`
          *,
          farmer:profiles!crops_farmer_id_fkey(name, contact_number, location_state, recommendation_rating)
        `)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (searchQuery) {
        query = query.or(`name.ilike.%${searchQuery}%,type.ilike.%${searchQuery}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      setCrops(data || []);
    } catch (error: any) {
      console.error("Error fetching crops:", error);
      toast.error("Failed to load crops");
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBids = async () => {
    try {
      const { data, error } = await supabase
        .from("bids")
        .select(`
          *,
          crop:crops(name, farmer_id, farmer:profiles!crops_farmer_id_fkey(name, contact_number))
        `)
        .eq("bidder_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMyBids(data || []);
    } catch (error: any) {
      console.error("Error fetching bids:", error);
      toast.error("Failed to load your bids");
    }
  };

  const fetchMyDeals = async () => {
    try {
      const { data, error } = await supabase
        .from("deals")
        .select(`
          *,
          crop:crops(name),
          farmer:profiles!deals_farmer_id_fkey(name, contact_number, location_state, recommendation_rating, completed_deals_count)
        `)
        .eq("bidder_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMyDeals(data || []);
    } catch (error: any) {
      console.error("Error fetching deals:", error);
    }
  };

  const fetchBidderRating = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("recommendation_rating")
        .eq("id", user?.id)
        .single();

      if (error) throw error;
      setBidderRating(data?.recommendation_rating || 4.0);
    } catch (error: any) {
      console.error("Error fetching rating:", error);
    }
  };

  const handleCancelBid = async (bidId: string, bidStatus: string) => {
    if (bidStatus === "accepted") {
      if (!confirm("Cancelling an accepted bid will result in a penalty. Continue?")) return;
    }

    try {
      if (bidStatus === "placed") {
        const { error } = await supabase
          .from("bids")
          .update({ status: "cancelled" })
          .eq("id", bidId);

        if (error) throw error;
        toast.success("Bid cancelled");
      } else if (bidStatus === "accepted") {
        const { data: bidData } = await supabase
          .from("bids")
          .select("crop_id")
          .eq("id", bidId)
          .single();

        const { data: dealData } = await supabase
          .from("deals")
          .select("id")
          .eq("crop_id", bidData?.crop_id)
          .eq("bidder_id", user?.id)
          .eq("status", "pending")
          .single();

        if (dealData) {
          const response = await supabase.functions.invoke("cancel-deal", {
            body: { dealId: dealData.id },
          });

          if (response.error) throw response.error;
          toast.success("Deal cancelled");
        }
      }

      fetchMyBids();
      fetchMyDeals();
    } catch (error: any) {
      console.error("Error cancelling bid:", error);
      toast.error(error.message || "Failed to cancel bid");
    }
  };

  const handleSealDeal = async (dealId: string) => {
    try {
      const response = await supabase.functions.invoke("seal-deal", {
        body: { dealId },
      });

      if (response.error) throw response.error;
      
      const bothSealed = response.data?.data?.bothSealed;
      toast.success(bothSealed ? "Deal completed! You can now rate each other." : "Deal sealed. Waiting for other party.");
      fetchMyDeals();
    } catch (error: any) {
      console.error("Error sealing deal:", error);
      toast.error(error.message || "Failed to seal deal");
    }
  };

  const handleCancelDeal = async () => {
    if (!selectedDealId) return;

    try {
      const response = await supabase.functions.invoke("cancel-deal", {
        body: { dealId: selectedDealId },
      });

      if (response.error) throw response.error;
      
      toast.success("Deal cancelled. Your rating has been adjusted.");
      fetchMyDeals();
      setCancelDialogOpen(false);
      setSelectedDealId(null);
    } catch (error: any) {
      console.error("Error cancelling deal:", error);
      toast.error(error.message || "Failed to cancel deal");
    }
  };

  const openCancelDialog = (dealId: string) => {
    setSelectedDealId(dealId);
    setCancelDialogOpen(true);
  };

  const openRatingDialog = (deal: any) => {
    setSelectedDealForRating(deal);
    setRatingDialogOpen(true);
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchCrops();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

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
            <div className="flex items-center gap-4">
              <RatingDisplay rating={bidderRating} size="lg" />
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
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-muted rounded-full p-1">
            <TabsTrigger value="browse" className="rounded-full">Browse Crops</TabsTrigger>
            <TabsTrigger value="mybids" className="rounded-full">My Bids</TabsTrigger>
            <TabsTrigger value="mydeals" className="rounded-full">My Deals</TabsTrigger>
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
                  placeholder="Search crops by name or type..."
                  className="pl-10 rounded-full border-border"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="mb-4">
              <h2 className="text-2xl font-semibold text-foreground mb-2">Available Crops</h2>
              <p className="text-sm text-muted-foreground">Browse and place bids on listed crops</p>
            </div>

            {loading ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">Loading crops...</p>
              </Card>
            ) : crops.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">No crops available at the moment</p>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {crops.map((crop) => (
                  <Card
                    key={crop.id}
                    className="p-6 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-foreground">{crop.name}</h3>
                        <p className="text-sm text-muted-foreground">{crop.type}</p>
                      </div>
                      <Badge className="bg-primary text-primary-foreground">
                        {crop.quality_details?.grade || "Standard"}
                      </Badge>
                    </div>

                    <div className="space-y-3 mb-4">
                      <p className="text-sm text-muted-foreground">
                        Stock: <span className="font-medium text-foreground">{crop.stock_quintal} quintal available</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Expected: <span className="font-medium text-primary">₹{crop.expected_price_per_quintal}/quintal</span>
                      </p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        <span>{crop.location_state}</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Farmer:</span>
                          <RatingDisplay rating={crop.farmer?.recommendation_rating || 5.0} size="sm" />
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2"
                          onClick={() => {
                            setSelectedUser({
                              name: crop.farmer?.name,
                              location: crop.farmer?.location_state,
                              rating: crop.farmer?.recommendation_rating || 5.0,
                              contact: crop.farmer?.contact_number,
                              email: "",
                              totalDeals: 0,
                            });
                            setUserProfileOpen(true);
                          }}
                        >
                          <User className="h-3 w-3 mr-1" />
                          View
                        </Button>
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
            )}
          </TabsContent>

          <TabsContent value="mybids" className="space-y-4">
            {myBids.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">
                  Your placed bids will appear here
                </p>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {myBids.map((bid) => (
                  <Card
                    key={bid.id}
                    className="p-6 bg-gradient-card shadow-soft rounded-2xl border-border"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{bid.crop?.name}</h3>
                        <p className="text-sm text-muted-foreground">Farmer: {bid.crop?.farmer?.name}</p>
                      </div>
                      <Badge className={
                        bid.status === "accepted" ? "bg-green-500/10 text-green-500" :
                        bid.status === "rejected" ? "bg-red-500/10 text-red-500" :
                        bid.status === "cancelled" ? "bg-gray-500/10 text-gray-500" :
                        "bg-primary/10 text-primary"
                      }>
                        {bid.status}
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-muted-foreground">
                        Your Bid: <span className="font-semibold text-primary">₹{bid.bid_amount_per_quintal}/quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Quantity: <span className="font-medium text-foreground">{bid.bid_quantity_quintal} quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Total: <span className="font-semibold text-primary">₹{(bid.bid_amount_per_quintal * bid.bid_quantity_quintal).toFixed(2)}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Contact: <span className="font-medium text-foreground">{bid.crop?.farmer?.contact_number}</span>
                      </p>
                    </div>

                    {(bid.status === "placed" || bid.status === "accepted") && (
                      <Button 
                        variant="outline" 
                        className="w-full rounded-full text-destructive"
                        onClick={() => handleCancelBid(bid.id, bid.status)}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Cancel Bid
                      </Button>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="mydeals" className="space-y-4">
            {myDeals.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">
                  Your deals will appear here once bids are accepted
                </p>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {myDeals.map((deal) => (
                  <Card
                    key={deal.id}
                    className="p-6 bg-gradient-card shadow-soft rounded-2xl border-border"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground">{deal.crop?.name}</h3>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-muted-foreground">with {deal.farmer?.name}</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs"
                            onClick={() => {
                              setSelectedUser({
                                name: deal.farmer?.name,
                                location: deal.farmer?.location_state,
                                rating: deal.farmer?.recommendation_rating || 4.0,
                                contact: deal.farmer?.contact_number,
                                totalDeals: deal.farmer?.completed_deals_count || 0,
                              });
                              setUserProfileOpen(true);
                            }}
                          >
                            <User className="h-3 w-3 mr-1" />
                            View Profile
                          </Button>
                        </div>
                      </div>
                      <Badge className={
                        deal.status === "expired" && deal.farmer_sealed && deal.bidder_sealed && !deal.farmer_cancelled && !deal.bidder_cancelled ? "bg-green-500/10 text-green-500" :
                        deal.status === "expired" && (deal.farmer_cancelled || deal.bidder_cancelled) ? "bg-red-500/10 text-red-500" :
                        "bg-primary/10 text-primary"
                      }>
                        {deal.status === "expired" && deal.farmer_sealed && deal.bidder_sealed && !deal.farmer_cancelled && !deal.bidder_cancelled ? "Completed" :
                         deal.status === "expired" ? "Cancelled" : deal.status}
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
                        Contact: <span className="font-medium text-foreground">{deal.farmer?.contact_number}</span>
                      </p>
                      {deal.penalty_amount > 0 && (
                        <p className="text-sm text-destructive">
                          Penalty: ₹{deal.penalty_amount} ({deal.penalty_applied_to})
                        </p>
                      )}
                    </div>

                    {deal.status === "pending" && !deal.bidder_sealed && !deal.farmer_sealed && (
                      <div className="flex gap-2">
                        <Button 
                          className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
                          onClick={() => handleSealDeal(deal.id)}
                        >
                          <Handshake className="h-4 w-4 mr-1" />
                          Seal Deal
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 rounded-full text-destructive"
                          onClick={() => openCancelDialog(deal.id)}
                        >
                          Cancel
                        </Button>
                      </div>
                    )}
                    
                    {deal.status === "pending" && deal.bidder_sealed && !deal.farmer_sealed && (
                      <div className="text-center py-3 px-4 bg-primary/5 rounded-lg">
                        <p className="text-sm text-muted-foreground">✓ You sealed this deal. Waiting for farmer to seal.</p>
                      </div>
                    )}
                    
                    {deal.status === "expired" && deal.farmer_sealed && deal.bidder_sealed && !deal.farmer_cancelled && !deal.bidder_cancelled && !deal.bidder_rated && (
                      <Button 
                        className="w-full rounded-full bg-primary hover:bg-primary-dark"
                        onClick={() => openRatingDialog(deal)}
                      >
                        Rate {deal.farmer?.name}
                      </Button>
                    )}
                    
                    {deal.bidder_rated && deal.farmer_rated && (
                      <div className="text-center py-2">
                        <p className="text-sm text-muted-foreground">✓ Both parties have rated this deal</p>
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
      
      {selectedCrop && (
        <BidDialog
          open={bidDialogOpen}
          onOpenChange={setBidDialogOpen}
          crop={selectedCrop}
          onSuccess={() => {
            fetchMyBids();
            fetchCrops();
          }}
        />
      )}
      
      {selectedUser && (
        <UserProfileDialog
          open={userProfileOpen}
          onOpenChange={setUserProfileOpen}
          user={selectedUser}
        />
      )}

      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this deal?</AlertDialogTitle>
            <AlertDialogDescription>
              Canceling this deal will slightly lower your reliability rating. This helps maintain trust in the community.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Deal</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelDeal} className="bg-destructive hover:bg-destructive/90">
              Yes, Cancel Deal
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {selectedDealForRating && (
        <RatingDialog
          open={ratingDialogOpen}
          onOpenChange={setRatingDialogOpen}
          dealId={selectedDealForRating.id}
          otherPartyName={selectedDealForRating.farmer?.name || "User"}
          onSuccess={fetchMyDeals}
        />
      )}
    </div>
  );
};

export default BidderDashboard;
