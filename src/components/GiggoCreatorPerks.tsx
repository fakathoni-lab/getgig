import { Gift, TrendingUp, Smile, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const icons = [Gift, TrendingUp, Smile, MapPin];

const GiggoCreatorPerks = () => {
  const { t } = useTranslation("landing");
  const items = t("perks.items", { returnObjects: true }) as { title: string; desc: string }[];

  return (
    <section className="py-24 px-4 relative overflow-hidden">
      <div className="decorative-circle w-96 h-96 -left-40 top-10" />
      <div className="container mx-auto max-w-5xl relative z-10">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-wide uppercase mb-3">{t("perks.label")}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold">{t("perks.title")}</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {items.map((item, i) => {
            const Icon = icons[i];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card-strong p-8"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
                  <Icon className="text-primary" size={24} />
                </div>
                <h3 className="text-lg font-bold mb-2 text-foreground">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default GiggoCreatorPerks;
