import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, LayoutDashboard, Search, User, CreditCard, Briefcase, Settings, Users } from "lucide-react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import NotificationBell from "@/components/NotificationBell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, role, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch brand company name if brand role
  const { data: brandProfile } = useQuery({
    queryKey: ["brand-profile-sidebar", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase
        .from("brand_profiles")
        .select("company_name, logo_url")
        .eq("user_id", profile.id)
        .maybeSingle();
      return data;
    },
    enabled: !!profile?.id && role === "brand",
  });

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const brandNav = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Campaigns", href: "/dashboard/campaigns", icon: Briefcase },
    { label: "Find Creators", href: "/dashboard/discover", icon: Users },
    { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  const creatorNav = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Browse Campaigns", href: "/dashboard/campaigns", icon: Search },
    { label: "My Work", href: "/my-work", icon: Briefcase },
    { label: "Earnings", href: "/dashboard/earnings", icon: CreditCard },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  const navItems = role === "brand" ? brandNav : creatorNav;

  const displayName = role === "brand"
    ? (brandProfile?.company_name || profile?.full_name || user?.email)
    : (profile?.full_name || user?.email);

  const initials = (displayName || "U").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div>
            <Link to="/" className="text-xl font-extrabold text-primary">Giggo</Link>
            <p className="text-xs text-muted-foreground capitalize mt-1">{role} account</p>
          </div>
          <NotificationBell />
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === item.href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={profile?.avatar_url || brandProfile?.logo_url || ""} />
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div className="truncate">
              <p className="text-sm font-medium text-foreground truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-2" /> Sign out
          </Button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex-1 flex flex-col">
        <header className="md:hidden border-b border-border px-4 py-3 flex items-center justify-between bg-card">
          <Link to="/" className="text-lg font-extrabold text-primary">Giggo</Link>
          <div className="flex items-center gap-1">
            <NotificationBell />
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        {/* Mobile nav */}
        <nav className="md:hidden flex border-b border-border bg-card overflow-x-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                location.pathname === item.href
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          ))}
        </nav>
        <main className="flex-1 p-4 md:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
