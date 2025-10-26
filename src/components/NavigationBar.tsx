import { Link, useLocation } from "react-router-dom";
import { Sprout, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const NavigationBar = () => {
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="h-10 w-10 rounded-full bg-gradient-hero flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <Sprout className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">AgriConnect</span>
        </Link>

        {location.pathname !== "/" && (
          <Button 
            variant="outline" 
            asChild
            className="rounded-full hover:bg-accent transition-smooth"
          >
            <Link to="/">
              <Home className="h-4 w-4 mr-2" />
              Home
            </Link>
          </Button>
        )}
      </div>
    </nav>
  );
};

export default NavigationBar;
