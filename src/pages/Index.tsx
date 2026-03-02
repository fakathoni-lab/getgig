import GiggoNavbar from "@/components/GiggoNavbar";
import GiggoHero from "@/components/GiggoHero";
import GiggoStats from "@/components/GiggoStats";
import GiggoFeatures from "@/components/GiggoFeatures";
import GiggoHowItWorks from "@/components/GiggoHowItWorks";
import GiggoCreatorPerks from "@/components/GiggoCreatorPerks";
import GiggoTestimonials from "@/components/GiggoTestimonials";
import GiggoFAQ from "@/components/GiggoFAQ";
import GiggoCTA from "@/components/GiggoCTA";
import GiggoFooter from "@/components/GiggoFooter";

const Index = () => (
  <div className="min-h-screen bg-background">
    <GiggoNavbar />
    <GiggoHero />
    <GiggoStats />
    <GiggoFeatures />
    <GiggoHowItWorks />
    <GiggoCreatorPerks />
    <GiggoTestimonials />
    <GiggoFAQ />
    <GiggoCTA />
    <GiggoFooter />
  </div>
);

export default Index;
