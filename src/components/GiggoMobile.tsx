import { motion } from "framer-motion";
import { Smartphone } from "lucide-react";

const GiggoMobile = () => (
  <section className="py-24 px-4">
    <div className="container mx-auto max-w-4xl">
      <div className="glass-card p-10 md:p-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Smartphone className="text-primary" size={32} />
          </div>
          <p className="text-primary text-sm font-semibold tracking-wide uppercase mb-3">Mobile First</p>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4">Bisnis dalam Genggaman</h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-10">
            Tidak perlu buka laptop. Pantau analitik, terima job, dan cairkan dana langsung dari smartphone. Giggo didesain untuk kreator yang tidak pernah diam.
          </p>
          <div className="flex justify-center gap-8 flex-wrap">
            <div>
              <p className="text-3xl font-extrabold text-primary">Rp 5jt</p>
              <p className="text-sm text-muted-foreground">bulan ini</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-foreground">128 Job</p>
              <p className="text-sm text-muted-foreground">aktif</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default GiggoMobile;
