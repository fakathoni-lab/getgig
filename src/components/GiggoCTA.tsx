import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const GiggoCTA = () => {
  const { t } = useTranslation("landing");

  return (
    <section className="py-24 px-4">
      <div className="container mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card-strong p-12 md:p-16 text-center relative overflow-hidden"
        >
          <div className="decorative-circle w-40 h-40 -top-16 -right-16" />
          <div className="decorative-circle-strong w-24 h-24 -bottom-8 -left-8" />

          <h2 className="text-3xl md:text-5xl font-extrabold mb-6 relative z-10">
            {t("cta.title")}
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto relative z-10">
            {t("cta.subtitle")}
          </p>
          <Button size="lg" className="text-base px-10 py-7 rounded-full font-bold gap-2 glow-primary relative z-10">
            {t("cta.button")} <ArrowRight size={18} />
          </Button>
          <p className="text-xs text-muted-foreground mt-6 relative z-10">{t("cta.note")}</p>
        </motion.div>
      </div>
    </section>
  );
};

export default GiggoCTA;
