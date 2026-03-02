import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { motion } from "framer-motion";

const faqItems = [
  { q: "Apakah Giggo hanya untuk brand besar?", a: "Tidak. Ada tier Starter yang gratis untuk semua skala — dari brand SME yang baru mulai hingga enterprise dengan puluhan kampanye per bulan." },
  { q: "Apakah kreator di Giggo sudah terverifikasi?", a: "Ya. Setiap kreator melewati proses verifikasi dan mendapat Trust Score 8 dimensi yang diperbarui setiap kampanye selesai." },
  { q: "Bagaimana jika kreator tidak deliver?", a: "Sistem escrow memastikan dana tidak cair sebelum deliverable kamu setujui. Dispute resolution terdokumentasi dari hari pertama." },
  { q: "Kreator yang sudah saya pakai bisa masuk Giggo?", a: "Tentu. Kamu bisa invite kreator existing. Mereka dapat profil terverifikasi, kontrak digital, dan dibayar lebih cepat." },
  { q: "Berapa platform fee-nya?", a: "5–10% dari GMV kampanye — jauh lebih rendah dari overhead agency konvensional yang bisa 30–50%." },
];

const GiggoFAQ = () => {
  return (
    <section id="faq" className="py-24 px-4">
      <div className="container mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">FAQ</p>
          <h2 className="text-3xl md:text-5xl font-extrabold text-foreground">Pertanyaan yang Sering Ditanyakan</h2>
        </motion.div>

        <Accordion type="single" collapsible className="space-y-3">
          {faqItems.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="bg-card rounded-2xl px-6 border border-border/50 shadow-sm">
              <AccordionTrigger className="text-left font-semibold hover:no-underline py-5 text-foreground">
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
};

export default GiggoFAQ;
