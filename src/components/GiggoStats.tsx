import { motion } from "framer-motion";

const stats = [
  { value: "500+", label: "Kreator di Waitlist" },
  { value: "50+", label: "Brand Siap Kolaborasi" },
  { value: "5%", label: "Platform Fee Saja" },
  { value: "< 1 dt", label: "Pencairan QRIS" },
];

const GiggoStats = () => (
  <section className="py-16 border-y border-border/50">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center"
          >
            <p className="text-3xl md:text-4xl font-extrabold text-primary">{s.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default GiggoStats;
