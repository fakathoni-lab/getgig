import GiggoNavbar from "@/components/GiggoNavbar";
import GiggoHero from "@/components/GiggoHero";
import GiggoProblem from "@/components/GiggoProblem";
import GiggoFeatures from "@/components/GiggoFeatures";
import GiggoHowItWorks from "@/components/GiggoHowItWorks";
import GiggoBenefits from "@/components/GiggoBenefits";
import GiggoPricing from "@/components/GiggoPricing";
import GiggoTestimonials from "@/components/GiggoTestimonials";
import GiggoTrustTier from "@/components/GiggoTrustTier";
import GiggoFAQ from "@/components/GiggoFAQ";
import GiggoCTA from "@/components/GiggoCTA";
import GiggoFooter from "@/components/GiggoFooter";

const Index = () => (
  <div className="min-h-screen bg-background">
    <GiggoNavbar />
    <GiggoHero />
    <GiggoProblem />
    <GiggoFeatures />
    <GiggoHowItWorks />
    <GiggoBenefits />
    <GiggoPricing />
    <GiggoTestimonials />
    <GiggoTrustTier />
    <GiggoFAQ />
    <GiggoCTA />
    <GiggoFooter />
  </div>
);

export default Index;
