import { BarChart3, ShoppingBag, Zap } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  { icon: BarChart3, badge: "Live", title: "Analitik Kampanye Real-time", desc: "Pantau views, klik, konversi, dan pendapatan setiap kampanye dalam satu layar." },
  { icon: ShoppingBag, title: "Toko Digital Milikmu", desc: "Jual preset, e-book, atau tiket webinar langsung ke audiensmu. Storefront siap pakai tanpa coding." },
  { icon: Zap, title: "Pencairan QRIS Instan", desc: "Dana masuk ke saldo kamu dalam hitungan detik. Tidak ada invoice 30 hari. Tidak ada tunggu disetujui." },
];

const GiggoFeatures = () => (
  <section id="fitur" className="py-24 px-4">
    <div className="container mx-auto max-w-5xl">
      <div className="text-center mb-16">
        <p className="text-primary text-sm font-semibold tracking-wide uppercase mb-3">Platform Lengkap</p>
        <h2 className="text-3xl md:text-5xl font-extrabold">Satu Dashboard. Tiga Mesin Penghasilan.</h2>
        <p className="text-muted-foreground mt-4 max-w-xl mx-auto">Kreator terbaik tidak menghabiskan waktu di spreadsheet. Mereka menggunakan Giggo.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="glass-card p-8 hover:border-primary/30 transition-colors group"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                <Icon className="text-primary" size={24} />
              </div>
              {f.badge && (
                <span className="inline-block text-xs font-semibold bg-primary/20 text-primary px-2 py-0.5 rounded-full mb-3">{f.badge}</span>
              )}
              <h3 className="text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  </section>
);

export default GiggoFeatures;
