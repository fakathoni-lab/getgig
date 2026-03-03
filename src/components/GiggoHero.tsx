import { ArrowRight, Play, TrendingUp, Zap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import dashboardHero from "@/assets/dashboard-hero.png";

const GiggoHero = () => {
  const { t } = useTranslation("landing");
  const navigate = useNavigate();

  return (
    <section className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 px-4 overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute top-20 right-0 w-[300px] h-[300px] rounded-full bg-primary/15 blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-[200px] h-[200px] rounded-full bg-primary/8 blur-3xl pointer-events-none" />

      <div className="container mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — Copy */}
          <div className="max-w-xl">
            {/* Performance badges */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-wrap items-center gap-2 mb-8"
            >
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-accent-foreground">
                <TrendingUp size={13} /> Performance UGC
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-card border border-border text-xs font-semibold text-foreground shadow-sm">
                <Zap size={13} className="text-primary" /> 48h Turnaround
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-card border border-border text-xs font-semibold text-foreground shadow-sm">
                <ShieldCheck size={13} className="text-primary" /> Escrow Protected
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight mb-6 text-foreground"
            >
              {t("hero.headline_1")}{" "}
              <span className="text-gradient">{t("hero.headline_2")}</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-base md:text-lg text-muted-foreground leading-relaxed mb-10 max-w-md"
            >
              {t("hero.subtitle_1")}{" "}
              {t("hero.subtitle_2")}{" "}
              {t("hero.subtitle_3")}
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="flex flex-wrap items-center gap-4 mb-10"
            >
              <Button
                size="lg"
                className="text-base px-8 py-6 rounded-full font-bold gap-2 glow-primary"
                onClick={() => navigate("/signup")}
              >
                {t("hero.cta")} <ArrowRight size={18} />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base px-8 py-6 rounded-full font-bold gap-2 border-border hover:bg-accent"
                onClick={() => {
                  document.getElementById("cara-kerja")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <Play size={16} className="text-primary" />
                {t("hero.secondary_cta")}
              </Button>
            </motion.div>

            {/* Social proof */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="flex items-center gap-3"
            >
              <div className="flex -space-x-2.5">
                {["R", "A", "D", "K"].map((letter, i) => (
                  <div
                    key={i}
                    className="w-9 h-9 rounded-full bg-primary/15 border-2 border-card flex items-center justify-center text-xs font-bold text-primary"
                  >
                    {letter}
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground font-medium">
                {t("hero.social_proof")}
              </p>
            </motion.div>
          </div>

          {/* Right — Dashboard mockup */}
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="absolute inset-0 bg-primary/10 rounded-3xl blur-3xl scale-90 pointer-events-none" />

            <div className="relative glass-card-strong p-2 rounded-2xl shadow-2xl">
              <img
                src={dashboardHero}
                alt="Giggo Campaign Dashboard — real-time creator performance tracking"
                className="w-full rounded-xl"
                loading="eager"
              />
            </div>

            {/* Floating: ROAS card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="absolute -bottom-6 -left-8 glass-card p-4 rounded-xl shadow-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
                  <TrendingUp size={20} className="text-primary" />
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">Avg. ROAS</p>
                  <p className="text-lg font-extrabold text-foreground">3.2x</p>
                </div>
              </div>
            </motion.div>

            {/* Floating: Delivery speed */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="absolute -top-4 -right-6 glass-card p-4 rounded-xl shadow-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
                  <Zap size={20} className="text-primary" />
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">Delivery</p>
                  <p className="text-lg font-extrabold text-foreground">48h</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-16 lg:mt-20 flex flex-wrap justify-center gap-4"
        >
          {(t("hero.stats", { returnObjects: true }) as Array<{ icon: string; label: string }>).map((s, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-card border border-border shadow-sm"
            >
              <span className="text-lg">{s.icon}</span>
              <span className="text-sm font-bold text-foreground">{s.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default GiggoHero;
