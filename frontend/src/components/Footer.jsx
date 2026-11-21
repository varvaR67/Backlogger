// frontend/src/components/Footer.jsx
import { Heart } from 'lucide-react';
import { useTranslation } from '../i18n.js';

const MONOBANK_JAR_URL = 'https://send.monobank.ua/jar/6DBycstjdj';

export default function Footer() {
  const { t } = useTranslation();

  const handleSupportProject = () => {
    window.open(MONOBANK_JAR_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 relative z-10 border-t border-white/[0.07] text-xs text-gray-400 flex flex-col sm:flex-row items-center justify-between gap-4">
      <span>
        © {new Date().getFullYear()} Backlogger — {t('footer_created')} 🇺🇦
      </span>

      <button
        type="button"
        onClick={handleSupportProject}
        className="group flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.03] hover:bg-pink-500/15 border border-white/10 hover:border-pink-500/35 text-gray-300 hover:text-pink-300 transition-all active:scale-95 cursor-pointer"
      >
        <Heart className="w-3.5 h-3.5 text-pink-400 group-hover:fill-pink-400 transition-colors" />
        <span className="font-bold">{t('btn_support')}</span>
      </button>

      <div className="flex gap-4 text-gray-500">
        <span className="hover:text-gray-300 transition-colors">{t('landing_terms')}</span>
        <span className="hover:text-gray-300 transition-colors">{t('landing_privacy')}</span>
      </div>
    </footer>
  );
}