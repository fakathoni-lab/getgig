import { motion } from "framer-motion";
import {
  Search,
  LayoutDashboard,
  FileText,
  BarChart3,
  ShieldCheck,
  Zap,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import type { LucideIcon } from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  search: Search,
  dashboard: LayoutDashboard,
  fileText: FileText,
  barChart: BarChart3,
  shield: ShieldCheck,
  zap: Zap,
};

const GiggoFeatures = () => {
  const { t } = useTranslation("landing");
  const navigate = useNavigate();
  const features = t("features.items", { returnObjects: true }) as Array<{
    icon: string;
    title: string;
    desc: string;
    metric: string;
  }>;

  return (
    <section id="fitur" className="py-24 lg:py-32 px-4 bg-background">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16 lg:mb-20"
        >
          <div className="inline-flex items-center gap-2 bg-accent rounded-full px-4 py-1.5 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="text-accent-foreground text-xs font-semibold tracking-wide uppercase">
              {t("features.label")}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-[2.75rem] font-extrabold leading-tight tracking-tight text-foreground mb-5">
            {t("features.title_1")}
            <br className="hidden sm:block" />
            <span className="text-gradient">{t("features.title_2")}</span>
          </h2>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            {t("features.subtitle")}
          </p>
        </motion.div>

        {/* 3×2 Feature Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {features.map((f, i) => {
            const Icon = iconMap[f.icon] || Search;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="group relative bg-card border border-border rounded-2xl p-7 lg:p-8 hover:shadow-xl hover:border-primary/40 hover:-translate-y-1.5 transition-all duration-300 cursor-default"
              >
                {/* Icon container */}
                <div className="w-11 h-11 rounded-xl bg-accent flex items-center justify-center mb-5 group-hover:bg-primary/15 transition-colors duration-300">
                  <Icon
                    size={20}
                    className="text-accent-foreground group-hover:text-primary transition-colors duration-300"
                    strokeWidth={1.8}
                  />
                </div>

                {/* Content */}
                <h3 className="text-base lg:text-[1.05rem] font-bold text-foreground mb-2 leading-snug">
                  {f.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  {f.desc}
                </p>

                {/* Metric badge */}
                {f.metric && (
                  <div className="inline-flex items-center gap-1.5 bg-accent/80 rounded-full px-3 py-1">
                    <span className="w-1 h-1 rounded-full bg-primary" />
                    <span className="text-xs font-semibold text-accent-foreground">
                      {f.metric}
                    </span>
                  </div>
                )}

                {/* Hover arrow indicator */}
                <div className="absolute top-7 right-7 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ArrowRight
                    size={16}
                    className="text-primary -rotate-45"
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-14"
        >
          <Button
            size="lg"
            className="rounded-full px-8 py-6 font-bold gap-2 text-base"
            onClick={() => navigate("/signup")}
          >
            {t("features.cta")} <ArrowRight size={18} />
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default GiggoFeatures;
