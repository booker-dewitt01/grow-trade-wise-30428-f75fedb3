import { useState, useEffect } from "react";
import { Search, Filter, MapPin, FileText, AlertTriangle, User, X, Handshake } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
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
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { orderRecommendations } from "@/utils/recommendations";

const BidderDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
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
      if (!user?.id) {
        setLoading(false);
        return;
      }

      // Use recommendation engine with search filtering if needed
      const isSearchUsed = searchQuery.length > 0;
      let recommendedCrops = await orderRecommendations(user.id, isSearchUsed);

      // Apply search filter if query exists
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        recommendedCrops = recommendedCrops.filter(crop => 
          crop.name?.toLowerCase().includes(query) || 
          crop.type?.toLowerCase().includes(query)
        );
      }

      setCrops(recommendedCrops);
    } catch (error: any) {
      console.error("Error fetching crops:", error);
      toast.error(t('toast.failedLoadCrops'));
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
        .neq("status", "accepted")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMyBids(data || []);
    } catch (error: any) {
      console.error("Error fetching bids:", error);
      toast.error(t('toast.failedLoadBids'));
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
      if (!confirm(t('dashboard.cancelAcceptedBidWarning'))) return;
    }

    try {
      if (bidStatus === "placed") {
        const { error } = await supabase
          .from("bids")
          .update({ status: "cancelled" })
          .eq("id", bidId);

        if (error) throw error;
        toast.success(t('toast.bidCancelled'));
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
          toast.success(t('toast.bidCancelled'));
        }
      }

      fetchMyBids();
      fetchMyDeals();
    } catch (error: any) {
      console.error("Error cancelling bid:", error);
      toast.error(error.message || t('toast.failedCancelBid'));
    }
  };

  const handleSealDeal = async (dealId: string) => {
    try {
      const response = await supabase.functions.invoke("seal-deal", {
        body: { dealId },
      });

      if (response.error) throw response.error;
      
      const bothSealed = response.data?.data?.bothSealed;
      toast.success(bothSealed ? t('toast.dealCompletedRate') : t('toast.dealSealedWaiting'));
      fetchMyDeals();
    } catch (error: any) {
      console.error("Error sealing deal:", error);
      toast.error(error.message || t('toast.failedSealDeal'));
    }
  };

  const handleCancelDeal = async () => {
    if (!selectedDealId) return;

    try {
      const response = await supabase.functions.invoke("cancel-deal", {
        body: { dealId: selectedDealId },
      });

      if (response.error) throw response.error;
      
      toast.success(t('toast.dealCancelledPenalty'));
      fetchMyDeals();
      setCancelDialogOpen(false);
      setSelectedDealId(null);
    } catch (error: any) {
      console.error("Error cancelling deal:", error);
      toast.error(error.message || t('toast.failedCancelDeal'));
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
      
      <main className="container mx-auto px-2 sm:px-4 pt-24 pb-12">
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">{t('bidder.title')}</h1>
                <p className="text-sm sm:text-base text-muted-foreground">{t('bidder.subtitle')}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                <RatingDisplay rating={bidderRating} size="lg" />
                <CropPricePredictorDialog />
                <Button 
                  variant="outline" 
                  className="rounded-full text-sm sm:text-base"
                  onClick={() => navigate("/policies")}
                  size="sm"
                >
                  <FileText className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">{t('bidder.policies')}</span>
                  <span className="sm:hidden">Policies</span>
                </Button>
              </div>
            </div>
          </div>

        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 sm:mb-8 bg-muted rounded-full p-1">
            <TabsTrigger value="browse" className="rounded-full text-xs sm:text-sm">{t('bidder.browseCrops')}</TabsTrigger>
            <TabsTrigger value="mybids" className="rounded-full text-xs sm:text-sm">{t('bidder.myBids')}</TabsTrigger>
            <TabsTrigger value="mydeals" className="rounded-full text-xs sm:text-sm">{t('bidder.myDeals')}</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            <div className="flex items-center gap-3 mb-6 p-4 bg-primary/5 rounded-2xl border border-primary/20">
              <AlertTriangle className="h-5 w-5 text-primary" />
              <p className="text-sm text-muted-foreground">
                {t('bidder.minBidWarning')}
              </p>
            </div>

            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('bidder.searchPlaceholder')}
                  className="pl-10 rounded-full border-border"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="mb-4">
              <h2 className="text-2xl font-semibold text-foreground mb-2">{t('bidder.availableCrops')}</h2>
              <p className="text-sm text-muted-foreground">{t('bidder.availableCropsDesc')}</p>
            </div>

            {loading ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">{t('dashboard.loading')}</p>
              </Card>
            ) : crops.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">{t('bidder.noCropsMessage')}</p>
              </Card>
            ) : (
              <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {crops.map((crop) => (
                  <Card
                    key={crop.id}
                    className="p-6 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-semibold text-foreground">{t(`crop.${crop.name}`)}</h3>
                      <Badge className="bg-primary text-primary-foreground">
                        {crop.quality_details?.grade || t('bidder.standard')}
                      </Badge>
                    </div>

                    <div className="space-y-3 mb-4">
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.stock')} <span className="font-medium text-foreground">{crop.stock_quintal} {t('bidder.quintalAvailable')}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.expected')} <span className="font-medium text-primary">₹{crop.expected_price_per_quintal}/quintal</span>
                      </p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        <span>{t(`state.${crop.location_state}`)}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.posted')} <span className="font-medium text-foreground">{format(new Date(crop.created_at), 'MMM dd, yyyy')}</span>
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">{t('bidder.farmer')}</span>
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
                          {t('bidder.view')}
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
                      {t('bidder.placeBid')}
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
                  {t('bidder.noBidsMessage')}
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 sm:gap-6 sm:grid-cols-2">
                {myBids.map((bid) => (
                  <Card
                    key={bid.id}
                    className="p-6 bg-gradient-card shadow-soft rounded-2xl border-border"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{bid.crop?.name ? t(`crop.${bid.crop.name}`) : ''}</h3>
                        <p className="text-sm text-muted-foreground">{t('bidder.farmer')} {bid.crop?.farmer?.name}</p>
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
                        {t('bidder.yourBid')} <span className="font-semibold text-primary">₹{bid.bid_amount_per_quintal}/quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.quantity')} <span className="font-medium text-foreground">{bid.bid_quantity_quintal} quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.total')} <span className="font-semibold text-primary">₹{(bid.bid_amount_per_quintal * bid.bid_quantity_quintal).toFixed(2)}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.contact')} <span className="font-medium text-foreground">{bid.crop?.farmer?.contact_number}</span>
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="mydeals" className="space-y-4">
            {myDeals.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">
                  {t('bidder.noDealsMessage')}
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 sm:gap-6 sm:grid-cols-2">
                {myDeals.map((deal) => (
                  <Card
                    key={deal.id}
                    className="p-6 bg-gradient-card shadow-soft rounded-2xl border-border"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground">{deal.crop?.name ? t(`crop.${deal.crop.name}`) : ''}</h3>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-muted-foreground">{t('bidder.with')} {deal.farmer?.name}</p>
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
                            {t('bidder.viewProfile')}
                          </Button>
                        </div>
                      </div>
                      <Badge className={
                        deal.status === "expired" && deal.farmer_sealed && deal.bidder_sealed && !deal.farmer_cancelled && !deal.bidder_cancelled ? "bg-green-500/10 text-green-500" :
                        deal.status === "expired" && (deal.farmer_cancelled || deal.bidder_cancelled) ? "bg-red-500/10 text-red-500" :
                        "bg-primary/10 text-primary"
                      }>
                        {deal.status === "expired" && deal.farmer_sealed && deal.bidder_sealed && !deal.farmer_cancelled && !deal.bidder_cancelled ? t('bidder.completed') :
                         deal.status === "expired" ? t('bidder.cancelled') : deal.status}
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.quantity')} <span className="font-medium text-foreground">{deal.quantity_quintal} quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.price')} <span className="font-semibold text-primary">₹{deal.agreed_price_per_quintal}/quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.total')} <span className="font-semibold text-primary">₹{(deal.agreed_price_per_quintal * deal.quantity_quintal).toFixed(2)}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('bidder.contact')} <span className="font-medium text-foreground">{deal.farmer?.contact_number}</span>
                      </p>
                      {deal.penalty_amount > 0 && (
                        <p className="text-sm text-destructive">
                          {t('bidder.penalty')} ₹{deal.penalty_amount} ({deal.penalty_applied_to})
                        </p>
                      )}
                    </div>

                    {deal.status === "pending" && !deal.bidder_sealed && (
                      <div className="flex gap-2">
                        <Button 
                          className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
                          onClick={() => handleSealDeal(deal.id)}
                        >
                          <Handshake className="h-4 w-4 mr-1" />
                          {t('bidder.sealDeal')}
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 rounded-full text-destructive"
                          onClick={() => openCancelDialog(deal.id)}
                        >
                          {t('bidder.cancel')}
                        </Button>
                      </div>
                    )}
                    
                    {deal.status === "pending" && deal.bidder_sealed && !deal.farmer_sealed && (
                      <div className="text-center py-3 px-4 bg-primary/5 rounded-lg">
                        <p className="text-sm text-muted-foreground">{t('bidder.sealedWaiting')}</p>
                      </div>
                    )}
                    
                    {deal.status === "expired" && deal.farmer_sealed && deal.bidder_sealed && !deal.farmer_cancelled && !deal.bidder_cancelled && !deal.bidder_rated && (
                      <Button 
                        className="w-full rounded-full bg-primary hover:bg-primary-dark"
                        onClick={() => openRatingDialog(deal)}
                      >
                        {t('bidder.rate')} {deal.farmer?.name}
                      </Button>
                    )}
                    
                    {deal.bidder_rated && deal.farmer_rated && (
                      <div className="text-center py-2">
                        <p className="text-sm text-muted-foreground">{t('bidder.bothRated')}</p>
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
            <AlertDialogTitle>{t('bidder.cancelTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('bidder.cancelMessage')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('bidder.keepDeal')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelDeal} className="bg-destructive hover:bg-destructive/90">
              {t('bidder.confirmCancel')}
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
