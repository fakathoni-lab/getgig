import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  { num: "01", icon: "🤖", title: "AI Smart Matchmaking", desc: "Temukan kreator yang benar-benar cocok berdasarkan konten, brand affinity, dan data performa — bukan sekadar follower count." },
  { num: "02", icon: "📜", title: "Digital Contract Otomatis", desc: "Kontrak kampanye terbuat otomatis, terdokumentasi, dan legally enforceable. Tidak ada lagi 'kesepakatan WhatsApp'." },
  { num: "03", icon: "💳", title: "Escrow & Bayar Instan", desc: "Dana aman di escrow. Kreator dibayar 24–48 jam setelah deliverable disetujui. Terintegrasi QRIS, BCA, Mandiri, BNI, BRI." },
  { num: "04", icon: "📈", title: "Dashboard Real-Time", desc: "Pantau views, engagement, dan completion rate lintas kreator. Laporan siap kirim ke C-suite dalam hitungan menit." },
  { num: "05", icon: "🏆", title: "Trust Score 8 Dimensi", desc: "Setiap kreator dinilai dari 8 dimensi nyata — bukan rating bintang. Ini credit score-nya creator economy Indonesia." },
];

const GiggoFeatures = () => {
  return (
    <section id="fitur" className="py-24 px-4 relative overflow-hidden">
      <div className="decorative-circle w-80 h-80 -left-32 top-1/3 opacity-30" />
      <div className="container mx-auto max-w-5xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">Solusi Giggo</p>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-foreground">
            Satu Platform.
            <br />Seluruh Kampanye.
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Giggo bukan marketplace biasa. Ini adalah Creator Commerce OS —
            infrastruktur end-to-end yang mengelola seluruh siklus kampanye
            influencer dari satu tempat.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.slice(0, 3).map((f, i) => (
            <FeatureCard key={i} {...f} delay={i * 0.1} />
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6 mt-6 max-w-3xl mx-auto">
          {features.slice(3).map((f, i) => (
            <FeatureCard key={i + 3} {...f} delay={(i + 3) * 0.1} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Button size="lg" className="rounded-full px-8 py-6 font-bold gap-2">
            Coba Gratis Sekarang <ArrowRight size={18} />
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

const FeatureCard = ({ num, icon, title, desc, delay }: { num: string; icon: string; title: string; desc: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay }}
    className="section-alt rounded-2xl p-7 border-t-4 border-t-primary/60 hover:shadow-xl hover:-translate-y-1 transition-all group"
  >
    <div className="flex items-center gap-3 mb-4">
      <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">{num}</span>
      <span className="text-2xl">{icon}</span>
    </div>
    <h3 className="text-base font-bold mb-2 text-foreground">{title}</h3>
    <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
  </motion.div>
);

export default GiggoFeatures;
