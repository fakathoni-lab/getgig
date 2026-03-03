import { useState } from "react";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const GiggoPricing = () => {
  const { t } = useTranslation("landing");
  const navigate = useNavigate();
  const [annual, setAnnual] = useState(false);

  const plans = t("pricing.plans", { returnObjects: true }) as Array<{
    name: string;
    tagline: string;
    monthly: string;
    annual: string;
    annual_note: string;
    cta: string;
    recommended?: boolean;
    features: string[];
  }>;

  const faqs = t("pricing.faqs", { returnObjects: true }) as Array<{
    q: string;
    a: string;
  }>;

  return (
    <section id="harga" className="py-24 lg:py-32 px-4 bg-background">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 bg-accent rounded-full px-4 py-1.5 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="text-accent-foreground text-xs font-semibold tracking-wide uppercase">
              {t("pricing.label")}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-[2.75rem] font-extrabold leading-tight tracking-tight text-foreground mb-4">
            {t("pricing.title")}
          </h2>
          <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-8">
            {t("pricing.subtitle")}
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-3 bg-muted rounded-full p-1">
            <button
              onClick={() => setAnnual(false)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                !annual
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("pricing.monthly")}
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                annual
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("pricing.annually")}
              <span className="bg-primary/15 text-primary text-[11px] font-bold px-2 py-0.5 rounded-full">
                {t("pricing.save")}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-7 mb-16">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className={`relative rounded-2xl p-7 lg:p-8 transition-all duration-300 ${
                plan.recommended
                  ? "bg-foreground text-background border-2 border-foreground shadow-2xl scale-[1.02] lg:scale-105"
                  : "bg-card border border-border hover:shadow-lg hover:border-primary/30"
              }`}
            >
              {/* Recommended badge */}
              {plan.recommended && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground text-xs font-bold px-4 py-1.5 rounded-full">
                    {t("pricing.recommended")}
                  </span>
                </div>
              )}

              {/* Plan name & tagline */}
              <h3
                className={`text-2xl lg:text-[1.7rem] font-extrabold mb-2 ${
                  plan.recommended ? "text-background" : "text-foreground"
                }`}
              >
                {plan.name}
              </h3>
              <p
                className={`text-sm mb-6 leading-relaxed ${
                  plan.recommended
                    ? "text-background/70"
                    : "text-muted-foreground"
                }`}
              >
                {plan.tagline}
              </p>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-1.5">
                  <span
                    className={`text-4xl lg:text-[2.5rem] font-extrabold tracking-tight ${
                      plan.recommended ? "text-background" : "text-foreground"
                    }`}
                  >
                    {annual ? plan.annual : plan.monthly}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      plan.recommended
                        ? "text-background/60"
                        : "text-muted-foreground"
                    }`}
                  >
                    /{t("pricing.per_month")}
                  </span>
                </div>
                {annual && plan.annual_note && (
                  <p
                    className={`text-xs mt-1.5 ${
                      plan.recommended
                        ? "text-background/50"
                        : "text-muted-foreground"
                    }`}
                  >
                    {plan.annual_note}
                  </p>
                )}
              </div>

              {/* CTA */}
              <Button
                size="lg"
                className={`w-full rounded-full font-bold text-sm mb-7 ${
                  plan.recommended
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-foreground text-background hover:bg-foreground/90"
                }`}
                onClick={() => navigate("/signup")}
              >
                {plan.cta}
              </Button>

              {/* Divider */}
              <div
                className={`h-px mb-6 ${
                  plan.recommended ? "bg-background/15" : "bg-border"
                }`}
              />

              {/* Features */}
              <ul className="space-y-3.5">
                {plan.features.map((feat, j) => (
                  <li key={j} className="flex items-start gap-3">
                    <Check
                      size={16}
                      className={`mt-0.5 shrink-0 ${
                        plan.recommended ? "text-primary" : "text-primary"
                      }`}
                      strokeWidth={2.5}
                    />
                    <span
                      className={`text-sm leading-snug ${
                        plan.recommended
                          ? "text-background/80"
                          : "text-muted-foreground"
                      }`}
                    >
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Trust microcopy */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-sm text-muted-foreground mb-16"
        >
          {t("pricing.trust_note")}
        </motion.p>

        {/* Mini FAQ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <h3 className="text-lg font-bold text-foreground text-center mb-8">
            {t("pricing.faq_title")}
          </h3>
          <div className="space-y-6">
            {faqs.map((faq, i) => (
              <div key={i}>
                <h4 className="text-sm font-bold text-foreground mb-1.5">
                  {faq.q}
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default GiggoPricing;
