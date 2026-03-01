import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const GiggoCTA = () => (
  <section className="py-24 px-4">
    <div className="container mx-auto max-w-3xl text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="text-3xl md:text-5xl font-extrabold mb-6">
          Kreator terbaik tidak menunggu.
          <br />
          <span className="text-gradient">Mereka mulai hari ini.</span>
        </h2>
        <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
          Ribuan kreator Indonesia sudah dalam waitlist. Daftar sekarang dan dapatkan akses pertama ke platform yang akan mengubah cara kamu bekerja dengan brand.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" className="text-base px-8 py-6 rounded-full font-semibold gap-2 glow-primary">
            Daftar Gratis Sekarang <ArrowRight size={18} />
          </Button>
          <Button variant="ghost" size="lg" className="text-base text-muted-foreground">
            Sudah punya akun? Masuk →
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-6">Gratis selamanya · Tanpa kartu kredit · Batalkan kapanpun</p>
      </motion.div>
    </div>
  </section>
);

export default GiggoCTA;
