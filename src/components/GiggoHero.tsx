import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import dashboardImg from "@/assets/dashboard-hero.png";

const GiggoHero = () => {
  return (
    <section className="pt-32 pb-20 px-4">
      <div className="container mx-auto text-center max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8"
        >
          🟢 EARLY ACCESS TERBUKA · PERTAMA DI INDONESIA
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6"
        >
          Dari Konten ke Cuan.
          <br />
          <span className="text-gradient">Semua di Satu Tempat.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8"
        >
          Temukan brand deal, jual produk digital, dan terima pembayaran QRIS instan — tanpa spreadsheet, tanpa nego manual, tanpa menunggu invoice 30 hari.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col items-center gap-4 mb-6"
        >
          <Button size="lg" className="text-base px-8 py-6 rounded-full font-semibold gap-2 glow-primary">
            Mulai Gratis Sekarang <ArrowRight size={18} />
          </Button>
          <p className="text-xs text-muted-foreground">Gratis selamanya · Tanpa kartu kredit · Setup 5 menit</p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-xs text-muted-foreground flex items-center justify-center gap-1 mb-8"
        >
          <CheckCircle size={14} className="text-primary" /> 500+ kreator sudah dalam antrian
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-4 rounded-2xl overflow-hidden border border-border/50 glow-primary"
        >
          <img src={dashboardImg} alt="Dashboard Giggo menampilkan analitik kampanye kreator" className="w-full" />
        </motion.div>
      </div>
    </section>
  );
};

export default GiggoHero;
