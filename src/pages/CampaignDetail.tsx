import { useAuth } from "@/contexts/AuthContext";
import BrandCampaignDetail from "./BrandCampaignDetail";
import CreatorCampaignDetail from "./CreatorCampaignDetail";

const CampaignDetail = () => {
  const { role } = useAuth();
  return role === "brand" ? <BrandCampaignDetail /> : <CreatorCampaignDetail />;
};

export default CampaignDetail;
