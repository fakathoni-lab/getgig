import { motion } from "framer-motion";

const steps = [
  { num: "1", icon: "🔍", title: "Temukan Kreator", desc: "AI kami mencocokkan brand kamu dengan kreator yang paling relevan berdasarkan data — bukan feeling." },
  { num: "2", icon: "✍️", title: "Setujui & Kontrak", desc: "Brief terstruktur, kontrak digital otomatis, escrow aktif. Semua terdokumentasi sebelum kreator mulai kerja." },
  { num: "3", icon: "🚀", title: "Pantau & Bayar", desc: "Monitor kampanye real-time. Kreator selesai → kamu approve → pembayaran cair dalam 24 jam." },
];

const GiggoHowItWorks = () => {
  return (
    <section id="cara-kerja" className="py-24 px-4 section-alt relative overflow-hidden">
      <div className="decorative-circle-strong w-56 h-56 -right-16 bottom-0 opacity-40" />
      <div className="container mx-auto max-w-5xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">Cara Kerja</p>
          <h2 className="text-3xl md:text-5xl font-extrabold text-foreground">
            Dari Nol ke Kampanye Live
            <br />dalam 3 Langkah
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-16 left-[20%] right-[20%] h-0.5 bg-border" />

          {steps.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="text-center relative"
            >
              <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-extrabold mx-auto mb-5 shadow-lg relative z-10">
                {s.num}
              </div>
              <span className="text-3xl mb-3 block">{s.icon}</span>
              <h3 className="text-lg font-bold mb-2 text-foreground">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GiggoHowItWorks;
