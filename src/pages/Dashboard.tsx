import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { user, role, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-foreground">Giggo Dashboard</h1>
          <p className="text-sm text-muted-foreground capitalize">{role} account</p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4 mr-2" /> Sign out
        </Button>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <div className="rounded-2xl border border-border bg-card p-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Welcome, {profile?.display_name || user?.email} 🎉
          </h2>
          <p className="text-muted-foreground mb-6">
            {role === "brand"
              ? "You're all set to create campaigns and discover creators."
              : "You're all set to browse campaigns and land brand deals."}
          </p>
          <p className="text-sm text-muted-foreground">
            Dashboard features are coming soon — campaign management, analytics, and more.
          </p>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
