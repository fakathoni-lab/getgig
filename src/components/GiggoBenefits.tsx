import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";

const GiggoBenefits = () => {
  const [tab, setTab] = useState<"brand" | "creator">("brand");
  const { t } = useTranslation("landing");

  const brandBenefits = t("benefits.brand", { returnObjects: true }) as Array<{ title: string; desc: string }>;
  const creatorBenefits = t("benefits.creator", { returnObjects: true }) as Array<{ title: string; desc: string }>;
  const items = tab === "brand" ? brandBenefits : creatorBenefits;

  return (
    <section className="py-24 px-4 relative overflow-hidden">
      <div className="container mx-auto max-w-3xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">{t("benefits.label")}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold text-foreground">
            {t("benefits.title_1")}
            <br />{t("benefits.title_2")}
          </h2>
        </motion.div>

        <div className="flex justify-center mb-10">
          <div className="inline-flex bg-muted rounded-full p-1">
            <button
              onClick={() => setTab("brand")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all ${
                tab === "brand"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("benefits.tab_brand")}
            </button>
            <button
              onClick={() => setTab("creator")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all ${
                tab === "creator"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("benefits.tab_creator")}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {items.map((item, i) => (
              <div key={i} className="flex gap-4 items-start p-5 bg-card rounded-2xl border border-border/50 shadow-sm">
                <CheckCircle2 className="text-primary shrink-0 mt-0.5" size={22} />
                <div>
                  <h3 className="font-bold text-foreground mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default GiggoBenefits;
