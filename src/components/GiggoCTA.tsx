import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const GiggoCTA = () => {
  return (
    <section className="py-24 px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl bg-gradient-to-br from-primary to-[hsl(148,52%,38%)] p-12 md:p-16 text-center relative overflow-hidden"
        >
          <div className="absolute w-64 h-64 rounded-full bg-white/10 -top-20 -right-20 blur-xl" />
          <div className="absolute w-40 h-40 rounded-full bg-white/5 bottom-0 -left-10 blur-xl" />

          <h2 className="text-3xl md:text-5xl font-extrabold mb-6 text-white relative z-10 leading-tight">
            Kampanye influencer pertama
            <br />yang benar-benar bekerja untukmu
            <br />— dimulai hari ini.
          </h2>
          <p className="text-white/80 mb-8 max-w-xl mx-auto relative z-10">
            Setiap hari tanpa Giggo adalah hari kampanyemu
            dikelola lewat chat dan transferan. Itu bisa berubah dalam 10 menit.
          </p>
          <Button
            size="lg"
            variant="secondary"
            className="rounded-full px-10 py-7 text-base font-bold bg-white text-primary hover:bg-white/90 relative z-10"
          >
            Daftar Gratis Sekarang — Setup 10 Menit
          </Button>
          <p className="text-white/60 text-xs mt-6 relative z-10">
            Tidak ada kartu kredit · Batalkan kapan saja
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default GiggoCTA;
