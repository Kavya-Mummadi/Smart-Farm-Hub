import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { 
  Leaf, LogOut, User, Search, Pill, Cloud, MessageCircle, 
  MapPin, Wheat, Ruler, Settings, ChevronRight, BookMarked, Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useFarmerProfile } from "@/hooks/useFarmerProfile";
import { useToast } from "@/hooks/use-toast";
import NotificationBell from "@/components/NotificationBell";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const { profile, loading: profileLoading } = useFarmerProfile();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Signed out",
      description: "You have been successfully signed out.",
    });
    navigate("/");
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 w-full bg-card/80 backdrop-blur-md border-b border-border/50">
          <div className="container mx-auto px-4">
            <div className="flex h-16 items-center justify-between">
              <Skeleton className="h-10 w-40" />
              <Skeleton className="h-10 w-24" />
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          <div className="grid gap-6">
            <Skeleton className="h-48 w-full" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const quickActions = [
    {
      title: "Detect Disease",
      description: "Upload crop photos for AI analysis",
      icon: Search,
      color: "from-red-500 to-orange-500",
      href: "/detect-disease",
    },
    {
      title: "Detection History",
      description: "View past scans & reports",
      icon: Pill,
      color: "bg-gradient-nature",
      href: "/history",
    },
    {
      title: "Weather Updates",
      description: "Check forecasts for your area",
      icon: Cloud,
      color: "from-blue-500 to-cyan-500",
      href: "/weather",
    },
    {
      title: "Saved Remedies",
      description: "Browse treatments offline",
      icon: BookMarked,
      color: "from-emerald-500 to-teal-500",
      href: "/saved-remedies",
    },
    {
      title: "Farm Assistant",
      description: "Get personalized advice",
      icon: MessageCircle,
      color: "from-amber-500 to-yellow-500",
      href: "#",
    },
    {
      title: "Community Forum",
      description: "Ask questions & share tips",
      icon: Users,
      color: "from-violet-500 to-purple-500",
      href: "/forum",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-card/80 backdrop-blur-md border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-nature rounded-xl flex items-center justify-center shadow-nature">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-bold text-xl text-foreground">
                Smart<span className="text-primary">Farm</span>
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <NotificationBell />
              <Button variant="ghost" size="sm" asChild>
                <Link to="/profile">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Link>
              </Button>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl text-foreground mb-2">
            Welcome, {profile?.name || "Farmer"}! 👋
          </h1>
          <p className="text-muted-foreground">
            Manage your farm and access smart farming tools from your dashboard.
          </p>
        </div>

        {/* Profile Card */}
        <Card className="mb-8 border-border/50 bg-gradient-to-r from-primary/5 to-nature/5">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Farmer Profile
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/profile">
                  Edit Profile
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-medium">
                    {profile?.location_district && profile?.location_state
                      ? `${profile.location_district}, ${profile.location_state}`
                      : "Not set"}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-harvest/10 flex items-center justify-center">
                  <Wheat className="w-5 h-5 text-harvest" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Crops</p>
                  <p className="font-medium">
                    {profile?.crop_types && profile.crop_types.length > 0
                      ? profile.crop_types.join(", ")
                      : "Not set"}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-sky/10 flex items-center justify-center">
                  <Ruler className="w-5 h-5 text-sky" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Farm Size</p>
                  <p className="font-medium">{profile?.farm_size || "Not set"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <h2 className="font-heading font-semibold text-xl text-foreground mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.title} to={action.href}>
              <Card 
                className="cursor-pointer transition-all duration-300 hover-lift border-border/50 hover:border-primary/30 h-full"
              >
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4 shadow-lg`}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-base mb-1">{action.title}</CardTitle>
                  <CardDescription className="text-sm">{action.description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
