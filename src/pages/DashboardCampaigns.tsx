import { useAuth } from "@/contexts/AuthContext";
import BrandCampaigns from "@/pages/BrandCampaigns";
import CreatorBrowseCampaigns from "@/pages/CreatorBrowseCampaigns";

const DashboardCampaigns = () => {
  const { role } = useAuth();
  return role === "brand" ? <BrandCampaigns /> : <CreatorBrowseCampaigns />;
};

export default DashboardCampaigns;
