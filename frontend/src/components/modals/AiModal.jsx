// frontend/src/components/modals/AiModal.jsx
import { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { Bot, X, RefreshCw, Send } from 'lucide-react';
import { aiApi } from '../../api/aiApi.js';
import { useTranslation } from '../../i18n.js';
import useUiStore from '../../store/useUiStore.js';

function renderFormattedText(text = '') {
  const safeText = String(text || '');
  const lines = safeText
    .split('\n')
    .map((l) => l.trim())
    .filter((line) => {
      if (!line) return false;
      if (/^([-*_]{2,}|\/{2,}|\|[-:\s|]+\|)$/.test(line)) return false;
      return true;
    });

  const formatInline = (str) => {
    const cleaned = str
      .replace(/^#{1,6}\s*/, '')
      .replace(/^\/\/\s*/, '');

    const parts = cleaned.split(/(\*\*.*?\*\*|_[^_]+_)/g);
    return parts.map((part, partIdx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={partIdx} className="font-extrabold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
        return (
          <em key={partIdx} className="italic text-gray-100">
            {part.slice(1, -1)}
          </em>
        );
      }
      return <span key={partIdx}>{part.replace(/\*\*/g, '')}</span>;
    });
  };

  return lines.map((line, lineIdx) => {
    const isHeading = /^#{1,6}\s+/.test(line);
    const isBullet = /^[-*•]\s+/.test(line);
    const normalizedLine = isBullet ? line.replace(/^[-*•]\s+/, '• ') : line;

    if (isHeading) {
      return (
        <div
          key={lineIdx}
          className={`font-extrabold text-white text-sm sm:text-[15px] ${
            lineIdx > 0 ? 'mt-3.5 mb-1' : 'mb-1'
          }`}
        >
          {formatInline(normalizedLine)}
        </div>
      );
    }

    return (
      <p
        key={lineIdx}
        className={`${lineIdx > 0 ? 'mt-2' : ''} ${
          isBullet ? 'pl-2 text-gray-200' : ''
        }`}
      >
        {formatInline(normalizedLine)}
      </p>
    );
  });
}

export default function AiModal({ isCinemaView = false }) {
  const { t, lang } = useTranslation();
  const { closeModal, modalPayload } = useUiStore();

  const mode = modalPayload?.mode || (isCinemaView ? 'movies' : 'games');
  const isCinema = mode === 'movies';
  const initialGreeting = isCinema
    ? t('ai_greeting_movies')
    : t('ai_greeting_games');

  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const messagesEndRef = useRef(null);

  const displayedMessages = useMemo(
    () => [{ role: 'ai', text: initialGreeting }, ...aiMessages],
    [initialGreeting, aiMessages]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, isAiThinking]);

  const handleAskAi = async (customPrompt) => {
    const textToSend =
      typeof customPrompt === 'string' ? customPrompt : aiInput.trim();
    if (!textToSend || isAiThinking) return;

    const updatedHistory = [...aiMessages, { role: 'user', text: textToSend }];
    setAiMessages(updatedHistory);
    if (typeof customPrompt !== 'string') setAiInput('');
    setIsAiThinking(true);

    try {
      const data = await aiApi.chat({
        prompt: textToSend,
        mode,
        lang,
        history: updatedHistory,
      });
      setAiMessages((prev) => [...prev, { role: 'ai', text: data.reply }]);
    } catch (error) {
      const status = error.response?.status;
      const msg =
        error.response?.data?.message ||
        (error.request ? 'Сервер не відповідає' : error.message);
      setAiMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `Помилка ШІ${status ? ` (${status})` : ''}: ${msg}`,
        },
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  const quickQuestions = useMemo(() => {
    if (lang === 'en') {
      return isCinema
        ? [
            'What to watch tonight?',
            'Analyze my movie taste',
            'What is Interstellar about?',
            'Recommend a thriller with a twist',
          ]
        : [
            'What to play tonight?',
            'Analyze my gaming taste',
            'How long to beat Far Cry 5?',
            'What to play first from my backlog?',
          ];
    }
    if (lang === 'ru') {
      return isCinema
        ? [
            'Что посмотреть сегодня вечером?',
            'Проанализируй мой киновкус',
            'О чём фильм Интерстеллар?',
            'Посоветуй триллер с крутым финалом',
          ]
        : [
            'Во что поиграть сегодня вечером?',
            'Проанализируй мой игровой вкус',
            'Сколько часов занимает Far Cry 5?',
            'Что пройти из бэклога первым?',
          ];
    }
    return isCinema
      ? [
          'Що подивитись сьогодні ввечері?',
          'Проаналізуй мій кіносмак',
          'Про що фільм Інтерстеллар?',
          'Порадь трилер із крутим фіналом',
        ]
      : [
          'Що пограти сьогодні ввечері?',
          'Проаналізуй мій ігровий смак',
          'Скільки годин займає Far Cry 5?',
          'Що пройти з мого беклогу найпершим?',
        ];
  }, [isCinema, lang]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={closeModal}
      className="fixed inset-0 bg-black/75 backdrop-blur-xl z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#0e0e13] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        <div className="p-4 sm:p-5 bg-[#14141c] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-2xl border ${
                isCinema
                  ? 'bg-rose-500/15 border-rose-400/30 text-rose-300'
                  : 'bg-indigo-500/15 border-indigo-400/30 text-indigo-300'
              }`}
            >
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isCinema ? t('nav_ai_cinema') : t('nav_ai')}
              </h3>
              <p className="text-[11px] text-gray-400">{t('ai_sub')}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {aiMessages.length > 0 && (
              <button
                type="button"
                onClick={() => setAiMessages([])}
                className="text-[11px] text-gray-400 hover:text-white px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
              >
                {t('ai_clear')}
              </button>
            )}
            <button
              type="button"
              onClick={closeModal}
              className="text-gray-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 flex-1 min-h-[280px]">
          {displayedMessages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[86%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                  m.role === 'user'
                    ? isCinema
                      ? 'bg-rose-600 text-white'
                      : 'bg-indigo-600 text-white'
                    : 'bg-white/[0.05] border border-white/10 text-gray-200'
                }`}
              >
                {renderFormattedText(m.text)}
              </div>
            </div>
          ))}
          {isAiThinking && (
            <div
              className={`text-xs animate-pulse px-2 flex items-center gap-2 ${
                isCinema ? 'text-rose-300' : 'text-indigo-300'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{t('ai_thinking')}</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="px-4 pb-2 pt-1 flex flex-wrap gap-1.5">
          {quickQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isAiThinking}
              onClick={() => handleAskAi(q)}
              className={`text-[11px] bg-white/[0.04] border border-white/10 text-gray-300 hover:text-white px-2.5 py-1.5 rounded-xl transition-all ${
                isCinema
                  ? 'hover:bg-rose-500/20 hover:border-rose-400/40'
                  : 'hover:bg-indigo-500/20 hover:border-indigo-400/40'
              }`}
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAskAi();
          }}
          className="p-4 border-t border-white/10 flex gap-2"
        >
          <input
            type="text"
            maxLength={500}
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            placeholder={isCinema ? t('ai_ph_movies') : t('ai_ph_games')}
            className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500/60"
          />
          <button
            type="submit"
            disabled={isAiThinking}
            className={`px-4 py-2.5 rounded-xl text-white font-semibold text-xs flex items-center gap-1.5 transition-all ${
              isCinema
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-indigo-500 hover:bg-indigo-600'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}