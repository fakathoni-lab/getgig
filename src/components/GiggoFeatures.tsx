import { Briefcase, FileCheck, Zap, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const icons = [Briefcase, FileCheck, Zap, BarChart3];

const GiggoFeatures = () => {
  const { t } = useTranslation("landing");
  const items = t("features.items", { returnObjects: true }) as { title: string; desc: string }[];

  return (
    <section id="fitur" className="py-24 px-4 relative overflow-hidden">
      <div className="decorative-circle w-80 h-80 -left-32 top-1/3" />
      <div className="container mx-auto max-w-5xl relative z-10">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-wide uppercase mb-3">{t("features.label")}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4">{t("features.title")}</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">{t("features.subtitle")}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {items.map((f, i) => {
            const Icon = icons[i];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-8 hover:border-primary/30 transition-colors group"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                  <Icon className="text-primary" size={24} />
                </div>
                <h3 className="text-lg font-bold mb-2 text-foreground">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default GiggoFeatures;
