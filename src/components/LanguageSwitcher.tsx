import { useTranslation } from 'react-i18next';

const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation('landing');
  const current = i18n.language;

  const switchTo = (code: string) => {
    i18n.changeLanguage(code);
    localStorage.setItem('giggo_language', code);
    document.documentElement.lang = code;
  };

  return (
    <div
      className="inline-flex items-center rounded-full bg-muted p-0.5 text-xs font-medium"
      role="radiogroup"
      aria-label={t('language.switch')}
    >
      <button
        role="radio"
        aria-checked={current === 'id'}
        onClick={() => switchTo('id')}
        className={`px-2.5 py-1 rounded-full transition-all ${
          current === 'id'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        🇮🇩 ID
      </button>
      <button
        role="radio"
        aria-checked={current === 'en'}
        onClick={() => switchTo('en')}
        className={`px-2.5 py-1 rounded-full transition-all ${
          current === 'en'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        🇬🇧 EN
      </button>
    </div>
  );
};

export default LanguageSwitcher;
