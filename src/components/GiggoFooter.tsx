import { useTranslation } from "react-i18next";

const GiggoFooter = () => {
  const { t } = useTranslation("landing");

  return (
    <footer className="border-t border-border/50 py-16 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          <div className="col-span-2 md:col-span-1">
            <p className="text-xl font-extrabold text-foreground mb-3">Giggo</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{t("footer.description")}</p>
          </div>

          <div>
            <p className="font-semibold text-foreground text-sm mb-4">{t("footer.company")}</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.company_about")}</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.company_careers")}</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.company_blog")}</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.company_press")}</a></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-foreground text-sm mb-4">{t("footer.resources")}</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.resources_help")}</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.resources_guides")}</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.resources_api")}</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.resources_status")}</a></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-foreground text-sm mb-4">{t("footer.legal")}</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.legal_privacy")}</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.legal_terms")}</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">{t("footer.legal_cookies")}</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border/50 pt-6">
          <p className="text-xs text-muted-foreground text-center">{t("footer.copyright")}</p>
        </div>
      </div>
    </footer>
  );
};

export default GiggoFooter;
