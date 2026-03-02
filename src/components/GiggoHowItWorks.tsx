import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const GiggoHowItWorks = () => {
  const { t } = useTranslation("landing");
  const steps = t("how_it_works.steps", { returnObjects: true }) as { num: string; title: string; desc: string }[];

  return (
    <section id="cara-kerja" className="py-24 px-4 bg-secondary/50 relative overflow-hidden">
      <div className="decorative-circle-strong w-56 h-56 -right-16 bottom-0" />
      <div className="container mx-auto max-w-5xl relative z-10">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-wide uppercase mb-3">{t("how_it_works.label")}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold">{t("how_it_works.title")}</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-6">
            {steps.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="glass-card p-6 flex gap-5 items-start"
              >
                <span className="text-3xl font-extrabold text-primary/30 shrink-0">{s.num}</span>
                <div>
                  <h3 className="text-lg font-bold mb-1 text-foreground">{s.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Phone mockup placeholder */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="hidden md:flex items-center justify-center"
          >
            <div className="w-64 h-[500px] rounded-[2.5rem] bg-gradient-to-br from-primary/20 to-accent/30 border-2 border-border/30 flex items-center justify-center">
              <div className="w-56 h-[470px] rounded-[2rem] bg-card/80 border border-border/20 flex items-center justify-center">
                <span className="text-muted-foreground text-sm">📱 Giggo App</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default GiggoHowItWorks;
