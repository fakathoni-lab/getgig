import { motion } from "framer-motion";

const tiers = [
  {
    name: "Bronze",
    icon: "🥉",
    color: "hsl(30, 55%, 50%)",
    criteria: "0–4 completed gigs",
    brandBenefit: "Akses basic marketplace",
    creatorBenefit: "Onboarding path yang jelas",
    glow: false,
  },
  {
    name: "Silver",
    icon: "🥈",
    color: "hsl(0, 0%, 67%)",
    criteria: "5+ gigs, rating 4.0+",
    brandBenefit: "Priority listing kreator",
    creatorBenefit: "2x conversion rate",
    glow: false,
  },
  {
    name: "Gold",
    icon: "🥇",
    color: "hsl(48, 100%, 50%)",
    criteria: "20+ gigs, 4.5+, <48h turnaround",
    brandBenefit: "'Recommended' tag",
    creatorBenefit: "Premium campaign access",
    glow: true,
  },
  {
    name: "Diamond",
    icon: "💎",
    color: "hsl(168, 100%, 42%)",
    criteria: "Elite, human-verified",
    brandBenefit: "Giggo Verified Seal",
    creatorBenefit: "Revenue Intelligence + prioritas payout",
    glow: true,
    elite: true,
  },
];

const GiggoTrustTier = () => {
  return (
    <section className="py-24 px-4 trust-dark relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute w-96 h-96 rounded-full bg-primary/30 -top-40 -right-40 blur-3xl" />
        <div className="absolute w-64 h-64 rounded-full bg-primary/20 bottom-10 -left-20 blur-3xl" />
      </div>
      <div className="container mx-auto max-w-5xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">Trust Tier System</p>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white">
            Semakin Banyak Gig,
            <br />Semakin Besar Peluangmu.
          </h2>
          <p className="text-white/60 max-w-xl mx-auto mt-4">
            Setiap kreator di Giggo punya Trust Score yang berkembang.
            Brand pilih kreator berdasarkan data — kamu naik tier, kamu dapat lebih banyak.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tiers.map((tier, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`rounded-2xl p-6 border relative overflow-hidden ${
                tier.elite
                  ? "border-primary/50 bg-primary/10 shadow-[0_0_30px_hsl(148,52%,48%,0.15)]"
                  : "border-white/10 bg-white/5"
              }`}
              style={{ borderTopColor: tier.color, borderTopWidth: "3px" }}
            >
              {tier.elite && (
                <span className="absolute top-3 right-3 text-[10px] font-extrabold tracking-wider text-primary bg-primary/20 px-2.5 py-1 rounded-full">
                  ELITE
                </span>
              )}
              <span className="text-3xl mb-3 block">{tier.icon}</span>
              <h3 className="text-lg font-bold text-white mb-1">{tier.name}</h3>
              <p className="text-xs text-white/50 mb-4">{tier.criteria}</p>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-white/40 block">Brand:</span>
                  <span className="text-white/80">{tier.brandBenefit}</span>
                </div>
                <div>
                  <span className="text-white/40 block">Kreator:</span>
                  <span className="text-white/80">{tier.creatorBenefit}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GiggoTrustTier;
