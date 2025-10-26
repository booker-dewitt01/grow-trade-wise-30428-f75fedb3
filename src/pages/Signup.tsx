import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserPlus, Sprout, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contact: "",
    location: "",
    password: "",
    userType: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.contact || !formData.location || !formData.password || !formData.userType) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    // Mock signup - will connect to backend later
    toast({
      title: "Account created!",
      description: "Welcome to AgriConnect",
    });
    
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-accent/10 to-background flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-2xl p-8 bg-gradient-card shadow-hover rounded-2xl animate-fade-in">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-gradient-hero mb-4 shadow-soft hover:scale-110 transition-transform">
            <Sprout className="h-8 w-8 text-primary-foreground" />
          </Link>
          <h1 className="text-3xl font-bold text-foreground mb-2">Join AgriConnect</h1>
          <p className="text-muted-foreground">Create your account to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">Full Name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="rounded-full border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="rounded-full border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact" className="text-foreground">Contact Number</Label>
              <Input
                id="contact"
                placeholder="+91 XXXXX XXXXX"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                className="rounded-full border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="text-foreground">Location</Label>
              <Input
                id="location"
                placeholder="City, State"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="rounded-full border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="userType" className="text-foreground">I am a</Label>
              <Select value={formData.userType} onValueChange={(value) => setFormData({ ...formData, userType: value })}>
                <SelectTrigger className="rounded-full border-border">
                  <SelectValue placeholder="Select user type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="farmer">Farmer</SelectItem>
                  <SelectItem value="bidder">Bidder</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="rounded-full border-border"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="photo" className="text-foreground">Profile Photo</Label>
            <div className="flex items-center gap-4">
              <Button type="button" variant="outline" className="rounded-full">
                <Upload className="h-4 w-4 mr-2" />
                Upload Photo
              </Button>
              <span className="text-sm text-muted-foreground">Optional</span>
            </div>
          </div>

          <Button type="submit" className="w-full rounded-full bg-primary hover:bg-primary-dark shadow-soft transition-smooth">
            <UserPlus className="mr-2 h-4 w-4" />
            Create Account
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:text-primary-dark font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Signup;
