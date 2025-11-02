import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Eye, FileText, AlertTriangle, Check, X, Handshake, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import NavigationBar from "@/components/NavigationBar";
import ChatbotWidget from "@/components/ChatbotWidget";
import CropPricePredictorDialog from "@/components/CropPricePredictorDialog";
import CropFormDialog from "@/components/CropFormDialog";
import RatingDisplay from "@/components/RatingDisplay";
import RatingDialog from "@/components/RatingDialog";
import UserProfileDialog from "@/components/UserProfileDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";

const FarmerDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [crops, setCrops] = useState<any[]>([]);
  const [bidsReceived, setBidsReceived] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  const [farmerRating, setFarmerRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [selectedDealForRating, setSelectedDealForRating] = useState<any>(null);
  const [userProfileOpen, setUserProfileOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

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
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCrops(data || []);
    } catch (error: any) {
      console.error("Error fetching crops:", error);
      toast.error(t('toast.error'));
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
      toast.error(t('toast.error'));
    }
  };

  const fetchDeals = async () => {
    try {
      const { data, error } = await supabase
        .from("deals")
        .select(`
          *,
          crop:crops(name),
          bidder:profiles!deals_bidder_id_fkey(name, contact_number, location_state, recommendation_rating, completed_deals_count)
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
    if (!confirm(t('dashboard.confirmDeleteCrop'))) return;

    try {
      const { error } = await supabase
        .from("crops")
        .update({ status: "cancelled" })
        .eq("id", cropId);

      if (error) throw error;
      toast.success(t('toast.cropDeleted'));
      fetchCrops();
    } catch (error: any) {
      console.error("Error deleting crop:", error);
      toast.error(error.message || t('toast.error'));
    }
  };

  const handleAcceptBid = async (bidId: string) => {
    try {
      const response = await supabase.functions.invoke("accept-bid", {
        body: { bidId },
      });

      if (response.error) throw response.error;
      
      toast.success(t('toast.bidAccepted'));
      fetchBids();
      fetchCrops();
      fetchDeals();
    } catch (error: any) {
      console.error("Error accepting bid:", error);
      toast.error(error.message || t('toast.failedAcceptBid'));
    }
  };

  const handleRejectBid = async (bidId: string) => {
    try {
      const response = await supabase.functions.invoke("reject-bid", {
        body: { bidId },
      });

      if (response.error) throw response.error;
      
      toast.success(t('toast.bidRejected'));
      fetchBids();
    } catch (error: any) {
      console.error("Error rejecting bid:", error);
      toast.error(error.message || t('toast.failedRejectBid'));
    }
  };

  const handleSealDeal = async (dealId: string) => {
    try {
      const response = await supabase.functions.invoke("seal-deal", {
        body: { dealId },
      });

      if (response.error) throw response.error;
      
      const bothSealed = response.data?.data?.bothSealed;
      toast.success(bothSealed ? t('toast.dealCompleted') : t('toast.dealSealed'));
      fetchDeals();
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
      
      toast.success(t('toast.dealCancelled'));
      fetchDeals();
      fetchCrops();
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

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-2 sm:px-4 pt-24 pb-12">
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground">{t('farmer.title')}</h1>
              <p className="text-sm sm:text-base text-muted-foreground mt-1">{t('farmer.subtitle')}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              <RatingDisplay rating={farmerRating} size="lg" />
              <CropPricePredictorDialog />
              <Button 
                variant="outline" 
                className="rounded-full text-sm sm:text-base"
                onClick={() => navigate("/policies")}
                size="sm"
              >
                <FileText className="h-4 w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">{t('farmer.policies')}</span>
                <span className="sm:hidden">Policies</span>
              </Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="crops" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 sm:mb-8 bg-muted rounded-full p-1">
            <TabsTrigger value="crops" className="rounded-full text-xs sm:text-sm">{t('farmer.myCrops')}</TabsTrigger>
            <TabsTrigger value="bids" className="rounded-full text-xs sm:text-sm">
              {t('farmer.bidsReceived')}
              {bidsReceived.length > 0 && (
                <Badge className="ml-1 sm:ml-2 bg-primary text-primary-foreground text-xs">{bidsReceived.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="deals" className="rounded-full text-xs sm:text-sm">{t('farmer.myDeals')}</TabsTrigger>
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
                {t('farmer.addCrop')}
              </Button>
            </div>

            {loading ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">{t('dashboard.loading')}</p>
              </Card>
            ) : crops.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">{t('farmer.noCropsYet')}</p>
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
                        {crop.quality_details?.grade || t('farmer.standard')}
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.stock')} <span className="font-medium text-foreground">{crop.stock_quintal} quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.expected')} <span className="font-medium text-primary">₹{crop.expected_price_per_quintal}/quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.location')} <span className="font-medium text-foreground">{t(`state.${crop.location_state}`)}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.status')} <span className="font-medium text-foreground capitalize">{crop.status}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.posted')} <span className="font-medium text-foreground">{format(new Date(crop.created_at), 'MMM dd, yyyy')}</span>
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
                        {t('farmer.edit')}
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
                {t('dashboard.penaltyWarning')}
              </p>
            </div>

            {bidsReceived.length === 0 ? (
              <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
                <p className="text-muted-foreground">
                  {t('dashboard.noBidsInfo')}
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 sm:gap-6 sm:grid-cols-2">
                {bidsReceived.map((bid) => (
                  <Card
                    key={bid.id}
                    className="p-6 bg-gradient-card shadow-soft hover:shadow-hover transition-all duration-300 rounded-2xl border-border"
                  >
                  <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-semibold text-foreground">{bid.crop?.name ? t(`crop.${bid.crop.name}`) : ''}</h3>
                      <Badge className="bg-primary/10 text-primary">{t('farmer.new')}</Badge>
                    </div>

                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
                      <Avatar className="h-12 w-12 border-2 border-primary/20">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {bid.bidder?.name?.split(' ').map(n => n[0]).join('') || 'B'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{bid.bidder?.name}</p>
                        <p className="text-sm text-muted-foreground">{t(`state.${bid.bidder?.location_state}`)}</p>
                        <RatingDisplay rating={bid.bidder?.recommendation_rating || 5.0} size="sm" />
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.bidAmount')} <span className="font-semibold text-primary text-lg">₹{bid.bid_amount_per_quintal}/quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.quantity')} <span className="font-medium text-foreground">{bid.bid_quantity_quintal} quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.total')} <span className="font-semibold text-primary">₹{(bid.bid_amount_per_quintal * bid.bid_quantity_quintal).toFixed(2)}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.contact')} <span className="font-medium text-foreground">{bid.bidder?.contact_number}</span>
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
                        onClick={() => handleAcceptBid(bid.id)}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        {t('farmer.accept')}
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1 rounded-full"
                        onClick={() => handleRejectBid(bid.id)}
                      >
                        <X className="h-4 w-4 mr-1" />
                        {t('farmer.decline')}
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
                  {t('farmer.noDealsYet')}
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 sm:gap-6 sm:grid-cols-2">
                {deals.map((deal) => (
                  <Card
                    key={deal.id}
                    className="p-6 bg-gradient-card shadow-soft rounded-2xl border-border"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground">{deal.crop?.name ? t(`crop.${deal.crop.name}`) : ''}</h3>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-muted-foreground">{t('farmer.with')} {deal.bidder?.name}</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs"
                            onClick={() => {
                              setSelectedUser({
                                name: deal.bidder?.name,
                                location: deal.bidder?.location_state,
                                rating: deal.bidder?.recommendation_rating || 4.0,
                                contact: deal.bidder?.contact_number,
                                totalDeals: deal.bidder?.completed_deals_count || 0,
                              });
                              setUserProfileOpen(true);
                            }}
                          >
                            <User className="h-3 w-3 mr-1" />
                            {t('farmer.viewProfile')}
                          </Button>
                        </div>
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
                        {t('farmer.quantity')} <span className="font-medium text-foreground">{deal.quantity_quintal} quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.price')} <span className="font-semibold text-primary">₹{deal.agreed_price_per_quintal}/quintal</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.total')} <span className="font-semibold text-primary">₹{(deal.agreed_price_per_quintal * deal.quantity_quintal).toFixed(2)}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('farmer.contact')} <span className="font-medium text-foreground">{deal.bidder?.contact_number}</span>
                      </p>
                      {deal.penalty_amount > 0 && (
                        <p className="text-sm text-destructive">
                          {t('farmer.penalty')} ₹{deal.penalty_amount} ({deal.penalty_applied_to})
                        </p>
                      )}
                    </div>

                    {deal.status === "pending" && !deal.farmer_sealed && (
                      <div className="flex gap-2">
                        <Button 
                          className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
                          onClick={() => handleSealDeal(deal.id)}
                        >
                          <Handshake className="h-4 w-4 mr-1" />
                          {t('farmer.sealDeal')}
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 rounded-full text-destructive"
                          onClick={() => openCancelDialog(deal.id)}
                        >
                          {t('farmer.cancel')}
                        </Button>
                      </div>
                    )}
                    
                    {deal.status === "pending" && deal.farmer_sealed && !deal.bidder_sealed && (
                      <div className="text-center py-3 px-4 bg-primary/5 rounded-lg">
                        <p className="text-sm text-muted-foreground">{t('farmer.youSealed')}</p>
                      </div>
                    )}
                    
                    {deal.status === "expired" && deal.farmer_sealed && deal.bidder_sealed && !deal.farmer_cancelled && !deal.bidder_cancelled && !deal.farmer_rated && (
                      <Button 
                        className="w-full rounded-full bg-primary hover:bg-primary-dark"
                        onClick={() => openRatingDialog(deal)}
                      >
                        {t('farmer.rate')} {deal.bidder?.name}
                      </Button>
                    )}
                    
                    {deal.bidder_rated && deal.farmer_rated && (
                      <div className="text-center py-2">
                        <p className="text-sm text-muted-foreground">{t('farmer.bothRated')}</p>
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

      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('farmer.cancelDealTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('farmer.cancelDealDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('farmer.keepDeal')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelDeal} className="bg-destructive hover:bg-destructive/90">
              {t('farmer.yesCancelDeal')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {selectedDealForRating && (
        <RatingDialog
          open={ratingDialogOpen}
          onOpenChange={setRatingDialogOpen}
          dealId={selectedDealForRating.id}
          otherPartyName={selectedDealForRating.bidder?.name || t('farmer.user')}
          onSuccess={fetchDeals}
        />
      )}

      {selectedUser && (
        <UserProfileDialog
          open={userProfileOpen}
          onOpenChange={setUserProfileOpen}
          user={selectedUser}
        />
      )}
    </div>
  );
};

export default FarmerDashboard;
