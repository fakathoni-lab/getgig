import { motion } from "framer-motion";

const steps = [
  { num: "01", title: "Buat Profil dalam 5 Menit", desc: "Setup nama, niche, dan platform sosialmu. Giggo otomatis membangun media kit profesional yang bisa dibagikan ke brand manapun." },
  { num: "02", title: "Terima & Kelola Job", desc: "Brand menemukan dan menghubungimu langsung. Setujui kontrak digital, kerjakan konten, dan submit laporan — semua dari satu halaman." },
  { num: "03", title: "Cuan Masuk Instan", desc: "Setelah konten diverifikasi, dana langsung masuk ke saldo QRIS kamu. Cairkan kapanpun, ke rekening apapun, tanpa minimum." },
];

const GiggoHowItWorks = () => (
  <section id="cara-kerja" className="py-24 px-4 bg-secondary/30">
    <div className="container mx-auto max-w-4xl">
      <div className="text-center mb-16">
        <p className="text-primary text-sm font-semibold tracking-wide uppercase mb-3">Cara Kerja</p>
        <h2 className="text-3xl md:text-5xl font-extrabold">Mulai Menghasilkan dalam 3 Langkah</h2>
      </div>

      <div className="space-y-8">
        {steps.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
            className="glass-card p-8 flex gap-6 items-start"
          >
            <span className="text-4xl font-extrabold text-primary/30 shrink-0">{s.num}</span>
            <div>
              <h3 className="text-xl font-bold mb-2">{s.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default GiggoHowItWorks;
