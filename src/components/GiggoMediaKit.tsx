import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";

const checklist = [
  "Statistik update otomatis dari platform",
  "Desain Drag & Drop, siap dalam 2 menit",
  "Unduh PDF atau bagikan link langsung ke brand",
];

const GiggoMediaKit = () => (
  <section className="py-24 px-4 bg-secondary/30">
    <div className="container mx-auto max-w-5xl">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-primary text-sm font-semibold tracking-wide uppercase mb-3">Media Kit Otomatis</p>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            Satu Profil. <br />Ribuan Peluang Brand.
          </h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            Stop kirim proposal manual. Bangun media kit profesional sekali, lalu gunakan untuk melamar ratusan brand deal atau jualan produk — semuanya dari satu link.
          </p>
          <ul className="space-y-3">
            {checklist.map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <CheckCircle size={18} className="text-primary shrink-0" />
                <span className="text-secondary-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="glass-card p-8"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">Performa</span>
              <span className="text-xs text-muted-foreground">Last 30 days</span>
            </div>
            <div className="h-24 bg-gradient-to-r from-primary/20 to-primary/5 rounded-xl flex items-end p-4 gap-1">
              {[40, 55, 35, 70, 60, 80, 65, 90, 75, 85].map((h, i) => (
                <div key={i} className="flex-1 bg-primary/60 rounded-t" style={{ height: `${h}%` }} />
              ))}
            </div>
            <div className="border-t border-border pt-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Rate Card</p>
              <p className="text-2xl font-extrabold text-primary">Rp 5jt</p>
              <p className="text-sm text-muted-foreground">per post · IG + TikTok</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default GiggoMediaKit;
