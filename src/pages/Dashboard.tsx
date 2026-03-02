import { useAuth } from "@/contexts/AuthContext";
import BrandDashboard from "@/pages/BrandDashboard";
import CreatorDashboard from "@/pages/CreatorDashboard";

const Dashboard = () => {
  const { role } = useAuth();
  return role === "brand" ? <BrandDashboard /> : <CreatorDashboard />;
};

export default Dashboard;
