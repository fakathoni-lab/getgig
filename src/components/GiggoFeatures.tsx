import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const GiggoFeatures = () => {
  const { t } = useTranslation("landing");
  const navigate = useNavigate();
  const features = t("features.items", { returnObjects: true }) as Array<{ num: string; icon: string; title: string; desc: string }>;

  return (
    <section id="fitur" className="py-24 px-4 relative overflow-hidden">
      <div className="decorative-circle w-80 h-80 -left-32 top-1/3 opacity-30" />
      <div className="container mx-auto max-w-5xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">{t("features.label")}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-foreground">
            {t("features.title_1")}
            <br />{t("features.title_2")}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {t("features.subtitle")}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.slice(0, 3).map((f, i) => (
            <FeatureCard key={i} {...f} delay={i * 0.1} />
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6 mt-6 max-w-3xl mx-auto">
          {features.slice(3).map((f, i) => (
            <FeatureCard key={i + 3} {...f} delay={(i + 3) * 0.1} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Button size="lg" className="rounded-full px-8 py-6 font-bold gap-2" onClick={() => navigate("/signup")}>
            {t("features.cta")} <ArrowRight size={18} />
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

const FeatureCard = ({ num, icon, title, desc, delay }: { num: string; icon: string; title: string; desc: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay }}
    className="section-alt rounded-2xl p-7 border-t-4 border-t-primary/60 hover:shadow-xl hover:-translate-y-1 transition-all group"
  >
    <div className="flex items-center gap-3 mb-4">
      <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">{num}</span>
      <span className="text-2xl">{icon}</span>
    </div>
    <h3 className="text-base font-bold mb-2 text-foreground">{title}</h3>
    <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
  </motion.div>
);

export default GiggoFeatures;
