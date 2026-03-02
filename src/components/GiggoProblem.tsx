import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const GiggoProblem = () => {
  const { t } = useTranslation("landing");
  const cards = t("problem.cards", { returnObjects: true }) as Array<{ icon: string; title: string; desc: string }>;

  return (
    <section className="py-24 px-4 section-alt relative overflow-hidden">
      <div className="decorative-circle w-64 h-64 -right-20 top-10 opacity-40" />
      <div className="container mx-auto max-w-5xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">{t("problem.label")}</p>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-foreground">
            {t("problem.title_1")}
            <br />
            {t("problem.title_2")}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {t("problem.subtitle")}
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-6 mb-10">
          {cards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-card rounded-2xl shadow-md p-6 pain-border hover:scale-[1.02] transition-transform"
            >
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center mb-4 text-lg">
                {card.icon}
              </div>
              <h3 className="text-base font-bold mb-2 text-foreground">{card.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{card.desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-sm italic text-destructive"
        >
          "{t("problem.closing")}"
        </motion.p>
      </div>
    </section>
  );
};

export default GiggoProblem;
