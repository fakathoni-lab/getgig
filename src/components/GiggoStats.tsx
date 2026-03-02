import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Building2, Clock, DollarSign, Heart } from "lucide-react";

const GiggoStats = () => {
  const { t } = useTranslation("landing");

  const stats = [
    { icon: Building2, value: t("stats.brands"), desc: t("stats.brands_desc") },
    { icon: Clock, value: t("stats.work"), desc: t("stats.work_desc") },
    { icon: DollarSign, value: t("stats.rate"), desc: t("stats.rate_desc") },
    { icon: Heart, value: t("stats.inclusive"), desc: t("stats.inclusive_desc") },
  ];

  return (
    <section className="py-16 relative overflow-hidden">
      <div className="decorative-circle w-64 h-64 -right-24 top-0" />
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6 text-center"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Icon className="text-primary" size={20} />
                </div>
                <p className="text-lg font-extrabold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default GiggoStats;
