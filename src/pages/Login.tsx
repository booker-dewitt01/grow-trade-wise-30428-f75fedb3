import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LogIn, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

const Login = () => {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userId || !password) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    // Mock login - will connect to backend later
    toast({
      title: "Welcome back!",
      description: "Login successful",
    });
    
    // Navigate based on user type (mock logic)
    navigate("/farmer");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-accent/10 to-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md p-8 bg-gradient-card shadow-hover rounded-2xl animate-fade-in">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-gradient-hero mb-4 shadow-soft hover:scale-110 transition-transform">
            <Sprout className="h-8 w-8 text-primary-foreground" />
          </Link>
          <h1 className="text-3xl font-bold text-foreground mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to continue to AgriConnect</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="userId" className="text-foreground">User ID</Label>
            <Input
              id="userId"
              placeholder="Enter your user ID"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="rounded-full border-border"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-foreground">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-full border-border"
            />
          </div>

          <Button type="submit" className="w-full rounded-full bg-primary hover:bg-primary-dark shadow-soft transition-smooth">
            <LogIn className="mr-2 h-4 w-4" />
            Sign In
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary hover:text-primary-dark font-medium transition-colors">
              Sign up
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Login;
