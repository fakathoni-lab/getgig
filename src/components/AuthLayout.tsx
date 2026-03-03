import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  heading: string;
  subheading: string;
}

const AuthLayout = ({ children, heading, subheading }: AuthLayoutProps) => {
  return (
    <div className="flex min-h-screen font-sans">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 text-white" style={{ backgroundColor: "hsl(var(--auth-panel))" }}>
        <div>
          <span className="text-2xl font-extrabold tracking-tight">Giggo</span>
        </div>
        <div className="max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight mb-4">
            Connect with the right creators. Grow your brand.
          </h2>
          <p className="text-lg text-white/70 leading-relaxed">
            Giggo is the trusted marketplace connecting Indonesian brands with verified content creators — powered by escrow payments and trust scores.
          </p>
        </div>
        <p className="text-sm text-white/40">© {new Date().getFullYear()} Giggo. All rights reserved.</p>
      </div>

      {/* Right form panel */}
      <div className="flex w-full lg:w-1/2 items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <span className="text-2xl font-extrabold text-foreground tracking-tight">Giggo</span>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground mb-1">{heading}</h1>
          <p className="text-sm text-muted-foreground mb-8">{subheading}</p>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
