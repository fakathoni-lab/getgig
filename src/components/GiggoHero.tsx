import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const GiggoHero = () => {
  const { t } = useTranslation("landing");

  return (
    <section className="relative pt-28 pb-20 px-4 overflow-hidden">
      {/* Decorative circles */}
      <div className="decorative-circle w-72 h-72 -top-20 -right-20 opacity-60" />
      <div className="decorative-circle-strong w-48 h-48 top-40 -left-16" />
      <div className="decorative-circle w-32 h-32 bottom-20 right-1/4" />

      <div className="container mx-auto text-center max-w-4xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-8"
        >
          {t("hero.badge")}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl lg:text-8xl font-extrabold leading-[0.95] mb-6"
        >
          {t("hero.headline_1")}
          <br />
          <span className="text-gradient">{t("hero.headline_2")}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
        >
          {t("hero.subtitle")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col items-center gap-4"
        >
          <Button size="lg" className="text-base px-10 py-7 rounded-full font-bold gap-2 glow-primary text-lg">
            {t("hero.cta")} <ArrowRight size={20} />
          </Button>
          <p className="text-xs text-muted-foreground">{t("hero.sub_cta")}</p>
        </motion.div>

        {/* Creator photo grid — decorative */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-16 grid grid-cols-3 md:grid-cols-5 gap-3 max-w-2xl mx-auto"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 to-accent/40 border border-border/30"
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default GiggoHero;
