const GiggoFooter = () => {
  return (
    <footer className="trust-dark py-16 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          <div className="col-span-2 md:col-span-1">
            <p className="text-xl font-extrabold text-white mb-3">Giggo</p>
            <p className="text-sm text-white/50 leading-relaxed mb-5">
              Infrastruktur Ekonomi Kreator Asia Tenggara
            </p>
            <div className="flex gap-3">
              {["Instagram", "TikTok", "LinkedIn"].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="text-xs text-white/40 hover:text-primary transition-colors"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="font-semibold text-white text-sm mb-4">Produk</p>
            <ul className="space-y-2 text-sm text-white/50">
              <li><a href="#" className="hover:text-primary transition-colors">Untuk Brand</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Untuk Kreator</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Harga</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">API & Developer</a></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-white text-sm mb-4">Perusahaan</p>
            <ul className="space-y-2 text-sm text-white/50">
              <li><a href="#" className="hover:text-primary transition-colors">Tentang Giggo</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Karir</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Press Kit</a></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-white text-sm mb-4">Kontak</p>
            <ul className="space-y-2 text-sm text-white/50">
              <li>halo@giggo.id</li>
              <li>
                <a
                  href="https://wa.me/6281234567890"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary/20 text-primary text-xs font-semibold hover:bg-primary/30 transition-colors mt-1"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/40">© 2026 Giggo. All rights reserved.</p>
          <div className="flex gap-4 text-xs text-white/40">
            <a href="#" className="hover:text-primary transition-colors">Kebijakan Privasi</a>
            <a href="#" className="hover:text-primary transition-colors">Syarat & Ketentuan</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default GiggoFooter;
