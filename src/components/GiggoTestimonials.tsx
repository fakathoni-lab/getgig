import { motion } from "framer-motion";

const testimonials = [
  {
    quote: "Sebelum Giggo, 3 hari seminggu habis untuk follow up kreator dan buat laporan. Sekarang semua berjalan otomatis.",
    name: "Riani D.",
    role: "Brand Manager, FMCG Jakarta",
    initial: "R",
  },
  {
    quote: "Saya pernah kena ghosting kreator setelah bayar DP Rp 15 juta. Dengan Giggo, itu tidak mungkin terjadi.",
    name: "Bima A.",
    role: "Founder, D2C Skincare Bandung",
    initial: "B",
  },
  {
    quote: "Revenue Intelligence Giggo buka mata saya — selama ini saya undercharge 40% dari nilai pasar.",
    name: "Indira K.",
    role: "Content Creator, 280K Followers",
    initial: "I",
  },
];

const proofStats = [
  { value: "Rp 5M+", label: "GMV per bulan (proyeksi)" },
  { value: "65%+", label: "Creator retention 90-hari" },
  { value: "NPS 50+", label: "Skor kepuasan brand" },
];

const GiggoTestimonials = () => {
  return (
    <section className="py-24 px-4 section-alt relative overflow-hidden">
      <div className="decorative-circle w-48 h-48 right-10 top-10 opacity-30" />
      <div className="container mx-auto max-w-5xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">Testimonial</p>
          <h2 className="text-3xl md:text-5xl font-extrabold text-foreground">Mereka Sudah Merasakannya.</h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="bg-card rounded-2xl shadow-md p-7 border-l-4 border-l-primary relative"
            >
              <span className="text-primary text-3xl font-serif absolute top-4 right-5 opacity-20">"</span>
              <p className="text-foreground text-sm leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  {t.initial}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-wrap justify-center gap-10"
        >
          {proofStats.map((s, i) => (
            <div key={i} className="text-center">
              <p className="text-3xl md:text-4xl font-extrabold text-primary">{s.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default GiggoTestimonials;
