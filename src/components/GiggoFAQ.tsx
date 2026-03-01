import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { motion } from "framer-motion";

const faqs = [
  { q: "Apakah Giggo benar-benar gratis?", a: "Ya. Pendaftaran 100% gratis, selamanya. Giggo hanya mengambil biaya platform 5% saat kamu berhasil mendapatkan pembayaran dari brand atau penjualan produk. Kalau tidak ada transaksi, tidak ada biaya." },
  { q: "Berapa lama proses pencairan dana?", a: "Instan — dalam hitungan detik. Giggo menggunakan QRIS native, sehingga dana langsung masuk ke saldo kamu dan bisa ditarik ke rekening manapun, kapanpun." },
  { q: "Apakah saya perlu punya PT atau CV?", a: "Tidak perlu. Kamu bisa mendaftar sebagai kreator individu hanya dengan KTP. Giggo dirancang untuk semua level — dari nano kreator hingga content house." },
  { q: "Bagaimana sistem kontrak kerja dengan brand?", a: "Giggo menyediakan Smart Contract otomatis yang melindungi kedua pihak. Ketika brand setuju, kontrak digital dibuat sistem dan berlaku mengikat. Invoice juga otomatis dibuat." },
  { q: "Bisakah saya mengedit tampilan toko dan media kit?", a: "Tentu. Giggo menyediakan Modular Media Kit Builder di mana kamu bisa mengubah susunan, warna, dan konten toko semudah drag-and-drop — tanpa perlu desainer." },
];

const GiggoFAQ = () => (
  <section id="faq" className="py-24 px-4">
    <div className="container mx-auto max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-5xl font-extrabold mb-4">Pertanyaan yang Sering Ditanya</h2>
        <p className="text-muted-foreground">
          Masih ada yang ingin ditanyakan?{" "}
          <a href="https://wa.me/6281234567890" className="text-primary hover:underline">Chat WhatsApp</a>
        </p>
      </motion.div>

      <Accordion type="single" collapsible className="space-y-3">
        {faqs.map((faq, i) => (
          <AccordionItem key={i} value={`faq-${i}`} className="glass-card px-6 border border-border/50">
            <AccordionTrigger className="text-left font-semibold hover:no-underline py-5">
              {faq.q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
              {faq.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);

export default GiggoFAQ;
