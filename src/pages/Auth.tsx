import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { z } from "zod";
import { normalizeToEnglish } from "@/utils/translate";

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  contact_number: z.string().min(10, "Contact number must be at least 10 digits"),
  location_state: z.string().min(2, "Please select a state"),
  date_of_birth: z.string().min(1, "Date of birth is required"),
  userType: z.enum(["farmer", "bidder"])
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required")
});

const Auth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signUp, signIn, user } = useAuth();
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);

  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    contact_number: "",
    location_state: "Maharashtra",
    date_of_birth: "",
    userType: "farmer" as "farmer" | "bidder"
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/farmer"); // Will be redirected based on role
    }
  }, [user, navigate]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validate input
      const validatedData = signupSchema.parse(signupData);
      
      setIsLoading(true);
      
      // Normalize Hindi input to English for database storage
      const normalizedName = await normalizeToEnglish(validatedData.name);
      const normalizedState = await normalizeToEnglish(validatedData.location_state);
      
      const { error } = await signUp({
        name: normalizedName,
        email: validatedData.email,
        password: validatedData.password,
        contact_number: validatedData.contact_number,
        location_state: normalizedState,
        date_of_birth: validatedData.date_of_birth,
        role: validatedData.userType
      });

      if (error) {
        // Check if it's a duplicate email error
        const isDuplicateEmail = error.message.includes("already registered") || 
                                 error.message.includes("User already registered");
        
        toast({
          title: t('toast.signupFailed'),
          description: isDuplicateEmail 
            ? t('toast.duplicateEmail')
            : error.message,
          variant: "destructive"
        });
        return;
      }

      toast({
        title: t('toast.accountCreated'),
        description: t('toast.welcomeAgriConnect')
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: t('toast.validationError'),
          description: error.errors[0].message,
          variant: "destructive"
        });
      } else {
        toast({
          title: t('toast.error'),
          description: t('toast.unexpectedError'),
          variant: "destructive"
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Validate input
      const validatedData = loginSchema.parse(loginData);
      
      setIsLoading(true);
      
      const { error } = await signIn(validatedData.email, validatedData.password);

      if (error) {
        toast({
          title: t('toast.loginFailed'),
          description: error.message,
          variant: "destructive"
        });
        return;
      }

      toast({
        title: t('toast.welcomeBack'),
        description: t('toast.successLogin')
      });
      
      // Navigation will happen automatically based on role
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: t('toast.validationError'),
          description: error.errors[0].message,
          variant: "destructive"
        });
      } else {
        toast({
          title: t('toast.error'),
          description: t('toast.unexpectedError'),
          variant: "destructive"
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8 group">
          <div className="h-12 w-12 rounded-full bg-gradient-hero flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <Sprout className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="text-2xl font-bold text-foreground">AgriConnect</span>
        </Link>

        <Card className="p-6 sm:p-8 bg-gradient-card shadow-hover rounded-2xl border-border">
          <Tabs defaultValue="signup" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4 sm:mb-6 bg-muted rounded-full p-1">
              <TabsTrigger value="signup" className="rounded-full text-xs sm:text-sm">{t('auth.signup')}</TabsTrigger>
              <TabsTrigger value="login" className="rounded-full text-xs sm:text-sm">{t('auth.login')}</TabsTrigger>
            </TabsList>

            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">{t('auth.fullName')}</Label>
                  <Input
                    id="signup-name"
                    type="text"
                    placeholder="John Doe"
                    value={signupData.name}
                    onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">{t('auth.email')}</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="your@email.com"
                    value={signupData.email}
                    onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-number">{t('auth.contactNumber')}</Label>
                  <Input
                    id="contact-number"
                    type="tel"
                    placeholder="+91 9876543210"
                    value={signupData.contact_number}
                    onChange={(e) => setSignupData({ ...signupData, contact_number: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location-state">{t('auth.state')}</Label>
                  <Input
                    id="location-state"
                    type="text"
                    placeholder="Maharashtra"
                    value={signupData.location_state}
                    onChange={(e) => setSignupData({ ...signupData, location_state: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date-of-birth">{t('auth.dateOfBirth')}</Label>
                  <Input
                    id="date-of-birth"
                    type="date"
                    value={signupData.date_of_birth}
                    onChange={(e) => setSignupData({ ...signupData, date_of_birth: e.target.value })}
                    required
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">{t('auth.password')}</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••"
                    value={signupData.password}
                    onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password">{t('auth.confirmPassword')}</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    value={signupData.confirmPassword}
                    onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="user-type">{t('auth.iAm')}</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant={signupData.userType === "farmer" ? "default" : "outline"}
                      onClick={() => setSignupData({ ...signupData, userType: "farmer" })}
                      className="rounded-full"
                    >
                      {t('auth.farmer')}
                    </Button>
                    <Button
                      type="button"
                      variant={signupData.userType === "bidder" ? "default" : "outline"}
                      onClick={() => setSignupData({ ...signupData, userType: "bidder" })}
                      className="rounded-full"
                    >
                      {t('auth.bidder')}
                    </Button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full rounded-full bg-primary hover:bg-primary-dark"
                  disabled={isLoading}
                >
                  {isLoading ? t('auth.creating') : t('auth.createAccount')}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">{t('auth.email')}</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="your@email.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">{t('auth.password')}</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full rounded-full bg-primary hover:bg-primary-dark"
                  disabled={isLoading}
                >
                  {isLoading ? t('auth.loggingIn') : t('auth.login')}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          {t('auth.terms')}{" "}
          <Link to="/policies" className="text-primary hover:underline">
            {t('auth.termsLink')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Auth;
