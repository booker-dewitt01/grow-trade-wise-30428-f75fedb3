import { Link, useLocation } from "react-router-dom";
import { Sprout, Home, LogOut, User } from "lucide-react";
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
      <div className="container mx-auto px-2 sm:px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-gradient-hero flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <Sprout className="h-4 w-4 sm:h-5 sm:w-5 text-primary-foreground" />
          </div>
          <span className="text-lg sm:text-xl font-bold text-foreground">AgriConnect</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="icon"
                className="rounded-full hover:bg-accent transition-smooth text-base font-semibold"
              >
                {language === 'hi' ? 'अ' : 'A'}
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
              size="sm"
            >
              <Link to="/">
                <Home className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('nav.home')}</span>
              </Link>
            </Button>
          )}
          
          {user && (
            <>
              <Button 
                variant="outline" 
                asChild
                className="rounded-full hover:bg-accent transition-smooth"
                size="sm"
              >
                <Link to="/profile">
                  <User className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">{t('nav.profile')}</span>
                </Link>
              </Button>
              <Button 
                variant="outline" 
                onClick={signOut}
                className="rounded-full hover:bg-accent transition-smooth"
                size="sm"
              >
                <LogOut className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('nav.logout')}</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavigationBar;
