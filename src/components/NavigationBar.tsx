import { Link, useLocation } from "react-router-dom";
import { Sprout, Home, LogOut, User, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NavigationBar = () => {
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="h-10 w-10 rounded-full bg-gradient-hero flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <Sprout className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">AgriConnect</span>
        </Link>

        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="icon"
                className="rounded-full hover:bg-accent transition-smooth"
              >
                <Languages className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                onClick={() => setLanguage('en')}
                className={language === 'en' ? 'bg-accent' : ''}
              >
                English
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setLanguage('hi')}
                className={language === 'hi' ? 'bg-accent' : ''}
              >
                हिन्दी (Hindi)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {location.pathname !== "/" && (
            <Button 
              variant="outline" 
              asChild
              className="rounded-full hover:bg-accent transition-smooth"
            >
              <Link to="/">
                <Home className="h-4 w-4 mr-2" />
                {t('nav.home')}
              </Link>
            </Button>
          )}
          
          {user && (
            <>
              <Button 
                variant="outline" 
                asChild
                className="rounded-full hover:bg-accent transition-smooth"
              >
                <Link to="/profile">
                  <User className="h-4 w-4 mr-2" />
                  {t('nav.profile')}
                </Link>
              </Button>
              <Button 
                variant="outline" 
                onClick={signOut}
                className="rounded-full hover:bg-accent transition-smooth"
              >
                <LogOut className="h-4 w-4 mr-2" />
                {t('nav.logout')}
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavigationBar;
