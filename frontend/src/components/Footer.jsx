import React from 'react';
import { ArrowUp } from 'lucide-react';
import { useTranslation } from '../i18n.js';

export default function Footer() {
  const { t } = useTranslation();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-12 pb-8 relative z-10 border-t border-white/[0.07] mt-16">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
        <div>
          <span className="font-semibold text-white">Backlogger</span> © {new Date().getFullYear()} — {t('landing_subtitle')}
        </div>

        <div className="flex items-center gap-6">
          <span className="hover:text-gray-200 cursor-pointer">{t('landing_terms')}</span>
          <span className="hover:text-gray-200 cursor-pointer">{t('landing_privacy')}</span>
          <span>{t('footer_created')} 🇺🇦</span>
        </div>

        <button
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="p-2.5 rounded-full bg-[#0b0b12] border border-white/10 hover:border-indigo-400/50 text-indigo-300 hover:text-white transition-all shadow-md"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>
    </footer>
  );
}

