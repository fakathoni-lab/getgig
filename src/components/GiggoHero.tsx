import { ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const GiggoHero = () => {
  const stats = [
    { icon: "👥", label: "500K+ Kreator Aktif" },
    { icon: "📈", label: "Rp 11T Pasar RI" },
    { icon: "⚡", label: "Pembayaran 24 Jam" },
  ];

  return (
    <section className="relative pt-28 pb-20 px-4 overflow-hidden">
      <div className="decorative-circle w-72 h-72 -top-20 -right-20 opacity-60" />
      <div className="decorative-circle-strong w-48 h-48 top-40 -left-16" />

      <div className="container mx-auto text-center max-w-4xl relative z-10">
        {/* App badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-3 mb-8"
        >
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-card border border-border text-sm font-medium text-foreground shadow-sm">
            🍎 App Store
          </span>
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-card border border-border text-sm font-medium text-foreground shadow-sm">
            ▶ Google Play
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-[1.05] mb-6 text-foreground"
        >
          Kampanye Influencer-mu{" "}
          <br />
          <span className="text-gradient">Harusnya Berjalan Sendiri.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Bukan lewat WhatsApp, spreadsheet, dan transferan manual.
          <br className="hidden md:block" />
          Giggo menghubungkan brand dengan kreator terverifikasi —
          <br className="hidden md:block" />
          dari AI matchmaking hingga pembayaran instan.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col items-center gap-5"
        >
          <Button size="lg" className="text-base px-10 py-7 rounded-full font-bold gap-2 glow-primary text-lg">
            Mulai Gratis <ArrowRight size={20} />
          </Button>

          {/* Social proof */}
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {["R", "A", "D"].map((letter, i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-primary/20 border-2 border-card flex items-center justify-center text-xs font-bold text-primary">
                  {letter}
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">500+ kreator sudah bergabung</p>
          </div>
        </motion.div>

        {/* Stat badges */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 flex flex-wrap justify-center gap-4"
        >
          {stats.map((s, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-card border border-border shadow-sm"
            >
              <span className="text-lg">{s.icon}</span>
              <span className="text-sm font-semibold text-foreground">{s.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default GiggoHero;
