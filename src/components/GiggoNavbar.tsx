import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const GiggoNavbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <a href="#" className="text-xl font-extrabold tracking-tight text-foreground">Giggo</a>

        <div className="hidden md:flex items-center gap-8">
          <a href="#fitur" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Fitur</a>
          <a href="#cara-kerja" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Cara Kerja</a>
          <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">FAQ</a>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">Masuk</Button>
          <Button size="sm">Mulai Gratis</Button>
        </div>

        <button onClick={() => setOpen(!open)} className="md:hidden text-foreground">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-background border-b border-border px-4 pb-4 space-y-3">
          <a href="#fitur" className="block text-sm text-muted-foreground">Fitur</a>
          <a href="#cara-kerja" className="block text-sm text-muted-foreground">Cara Kerja</a>
          <a href="#faq" className="block text-sm text-muted-foreground">FAQ</a>
          <Button className="w-full" size="sm">Mulai Gratis</Button>
        </div>
      )}
    </nav>
  );
};

export default GiggoNavbar;
