import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const brandBenefits = [
  { title: "Hemat 15–20 jam/bulan", desc: "Semua admin kampanye terotomasi — dari matching hingga laporan." },
  { title: "Nol risiko ghosting", desc: "Escrow aktif memastikan kreator baru dibayar setelah deliverable kamu setujui." },
  { title: "Pilih kreator dengan data, bukan feeling", desc: "Trust Score 8 dimensi tersedia sebelum kamu hire satu pun kreator." },
  { title: "Laporan instan siap presentasi", desc: "Dashboard real-time. Tidak perlu buat PowerPoint manual lagi." },
];

const creatorBenefits = [
  { title: "Dibayar dalam 24–48 jam", desc: "Bukan 14–30 hari. Cash flow kamu akhirnya bisa diprediksi." },
  { title: "Kontrak digital yang melindungimu", desc: "Legally enforceable. Bukan screenshot WhatsApp." },
  { title: "Bangun reputasi yang portable", desc: "Trust Score berkembang setiap gig — aset karir nyata yang dibawa ke mana-mana." },
  { title: "Tahu berapa kamu seharusnya charge", desc: "Revenue Intelligence Engine tunjukkan nilai pasar kamu berdasarkan data nyata." },
];

const GiggoBenefits = () => {
  const [tab, setTab] = useState<"brand" | "creator">("brand");
  const items = tab === "brand" ? brandBenefits : creatorBenefits;

  return (
    <section className="py-24 px-4 relative overflow-hidden">
      <div className="container mx-auto max-w-3xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">Manfaat Nyata</p>
          <h2 className="text-3xl md:text-5xl font-extrabold text-foreground">
            Untuk Brand. Untuk Kreator.
            <br />Untuk Semua.
          </h2>
        </motion.div>

        {/* Tab switcher */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex bg-muted rounded-full p-1">
            <button
              onClick={() => setTab("brand")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all ${
                tab === "brand"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Untuk Brand ✓
            </button>
            <button
              onClick={() => setTab("creator")}
              className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all ${
                tab === "creator"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Untuk Kreator
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {items.map((item, i) => (
              <div key={i} className="flex gap-4 items-start p-5 bg-card rounded-2xl border border-border/50 shadow-sm">
                <CheckCircle2 className="text-primary shrink-0 mt-0.5" size={22} />
                <div>
                  <h3 className="font-bold text-foreground mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default GiggoBenefits;
