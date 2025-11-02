import { useState, useEffect } from "react";
import { User, Mail, Phone, MapPin, Edit2, Save, X } from "lucide-react";
import NavigationBar from "@/components/NavigationBar";
import RatingDisplay from "@/components/RatingDisplay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { translateText, normalizeToEnglish } from "@/utils/translate";


const Profile = () => {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [profile, setProfile] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editedProfile, setEditedProfile] = useState({
    name: "",
    email: "",
    contact_number: "",
    location_state: "",
    date_of_birth: "",
  });
  const [displayName, setDisplayName] = useState<string>("");
  const [displayState, setDisplayState] = useState<string>("");

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user?.id)
        .single();

      if (error) throw error;
      setProfile(data);
      setEditedProfile({
        name: data.name || "",
        email: data.email || "",
        contact_number: data.contact_number || "",
        location_state: data.location_state || "",
        date_of_birth: data.date_of_birth || "",
      });
    } catch (error: any) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  // Compute display name and state based on selected language
  useEffect(() => {
    const computeLocalization = async () => {
      if (!profile) return;

      // Name translation
      if (language === 'hi' && profile.name) {
        const translated = await translateText(profile.name, 'en', 'hi');
        setDisplayName(translated);
      } else {
        setDisplayName(profile.name || '');
      }

      // State localization
      const state = profile.location_state;
      if (!state) {
        setDisplayState('');
        return;
      }

      if (language === 'en') {
        setDisplayState(state);
        return;
      }

      const key = `state.${state}`;
      const localized = t(key);
      if (!localized || localized === key || localized.includes('state.')) {
        // Fallback to API translation and cache it
        const translatedState = await translateText(state, 'en', 'hi');
        setDisplayState(translatedState);
      } else {
        setDisplayState(localized);
      }
    };

    computeLocalization();
  }, [language, profile, t]);

  const handleSave = async () => {
    try {
      // Normalize Hindi input to English for database storage
      const normalizedName = await normalizeToEnglish(editedProfile.name);
      const normalizedState = await normalizeToEnglish(editedProfile.location_state);
      
      const { error } = await supabase
        .from("profiles")
        .update({
          name: normalizedName,
          contact_number: editedProfile.contact_number,
          location_state: normalizedState,
          date_of_birth: editedProfile.date_of_birth,
        })
        .eq("id", user?.id);

      if (error) throw error;
      
      toast.success(t('profile.updateSuccess'));
      setIsEditing(false);
      fetchProfile();
    } catch (error: any) {
      console.error("Error updating profile:", error);
      toast.error(t('profile.updateError'));
    }
  };

  const handleCancel = () => {
    setEditedProfile({
      name: profile.name || "",
      email: profile.email || "",
      contact_number: profile.contact_number || "",
      location_state: profile.location_state || "",
      date_of_birth: profile.date_of_birth || "",
    });
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationBar />
        <main className="container mx-auto px-4 pt-24 pb-12">
          <Card className="p-8 text-center bg-gradient-card shadow-soft rounded-2xl">
            <p className="text-muted-foreground">{t('profile.loading')}</p>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">{t('profile.title')}</h1>
          
          <Card className="p-8 bg-gradient-card shadow-soft rounded-2xl border-border">
            <div className="flex flex-col items-center mb-8">
              <Avatar className="h-24 w-24 border-4 border-primary/20 mb-4">
                <AvatarImage src={profile?.photo_url} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                  {profile?.name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                </AvatarFallback>
              </Avatar>
              
              <div className="text-center mb-4">
                <h2 className="text-2xl font-semibold text-foreground mb-2">
                  {displayName || profile?.name}
                </h2>
                <RatingDisplay rating={profile?.recommendation_rating || 4.0} size="lg" />
                <p className="text-sm text-muted-foreground mt-2">
                  {profile?.completed_deals_count || 0} {t('profile.dealsCompleted')}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {isEditing ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">{t('profile.name')}</Label>
                    <Input
                      id="name"
                      value={editedProfile.name}
                      onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                      className="rounded-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">{t('profile.email')}</Label>
                    <Input
                      id="email"
                      value={editedProfile.email}
                      disabled
                      className="rounded-full bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">{t('profile.emailNote')}</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact">{t('profile.contact')}</Label>
                    <Input
                      id="contact"
                      value={editedProfile.contact_number}
                      onChange={(e) => setEditedProfile({ ...editedProfile, contact_number: e.target.value })}
                      className="rounded-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">{t('profile.location')}</Label>
                    <Input
                      id="location"
                      value={editedProfile.location_state}
                      onChange={(e) => setEditedProfile({ ...editedProfile, location_state: e.target.value })}
                      className="rounded-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dob">{t('profile.dob')}</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={editedProfile.date_of_birth}
                      onChange={(e) => setEditedProfile({ ...editedProfile, date_of_birth: e.target.value })}
                      className="rounded-full"
                      max={new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      className="flex-1 rounded-full bg-primary hover:bg-primary-dark"
                      onClick={handleSave}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {t('profile.save')}
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 rounded-full"
                      onClick={handleCancel}
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t('profile.cancel')}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-4 bg-background/50 rounded-xl">
                      <User className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('profile.name')}</p>
                        <p className="font-medium text-foreground">{displayName || profile?.name}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-background/50 rounded-xl">
                      <Mail className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('profile.email')}</p>
                        <p className="font-medium text-foreground">{profile?.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-background/50 rounded-xl">
                      <Phone className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('profile.contact')}</p>
                        <p className="font-medium text-foreground">{profile?.contact_number}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-background/50 rounded-xl">
                      <MapPin className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('profile.location')}</p>
                        <p className="font-medium text-foreground">{displayState}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 bg-background/50 rounded-xl">
                      <User className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t('profile.dob')}</p>
                        <p className="font-medium text-foreground">
                          {profile?.date_of_birth 
                            ? new Date(profile.date_of_birth).toLocaleDateString('en-IN', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })
                            : t('profile.dobNotProvided')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    className="w-full rounded-full bg-primary hover:bg-primary-dark mt-6"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    {t('profile.edit')}
                  </Button>
                </>
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Profile;
