// frontend/src/components/HomeModals.jsx
import { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  X,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Search,
  Globe,
  Gamepad2,
  Film,
  Check,
  Trophy,
  Plus,
} from "lucide-react";
import { useTranslation } from "../i18n";
import {
  AVATAR_PRESETS,
  ACCENT_THEMES,
  PLAYLIST_THEMES,
  TITLE_PRESETS,
} from "../constants/homeData";

export function AiModal({ onClose, mode = "games" }) {
  const { t, lang } = useTranslation();
  const isCinema = mode === "movies";
  const initialGreeting = isCinema
    ? t("ai_greeting_movies")
    : t("ai_greeting_games");

  const [aiMessages, setAiMessages] = useState([
    { role: "ai", text: initialGreeting },
  ]);
  const [aiInput, setAiInput] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setAiMessages((prev) =>
      prev.length <= 1 ? [{ role: "ai", text: initialGreeting }] : prev,
    );
  }, [initialGreeting]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages, isAiThinking]);

  const handleAskAi = async (customPrompt) => {
    const textToSend =
      typeof customPrompt === "string" ? customPrompt : aiInput.trim();
    if (!textToSend || isAiThinking) return;

    const updatedHistory = [...aiMessages, { role: "user", text: textToSend }];
    setAiMessages(updatedHistory);
    if (typeof customPrompt !== "string") setAiInput("");
    setIsAiThinking(true);

    try {
      const token = (localStorage.getItem("token") || "").replace(/^["']|["']$/g, "").trim();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await axios.post(
        "/api/ai/chat",
        {
          prompt: textToSend,
          mode,
          lang,
          history: updatedHistory.slice(1),
        },
        { headers },
      );

      setAiMessages((prev) => [...prev, { role: "ai", text: res.data.reply }]);
    } catch (error) {
      const status = error.response?.status;
      const msg =
        error.response?.data?.message ||
        (error.request ? "Сервер не відповідає" : error.message);
      setAiMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: `Помилка ШІ${status ? ` (${status})` : ""}: ${msg}`,
        },
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  const quickQuestions = useMemo(() => {
    if (lang === "en") {
      return isCinema
        ? [
            "What to watch tonight?",
            "Analyze my movie taste",
            "What is Interstellar about?",
            "Recommend a thriller with a twist",
          ]
        : [
            "What to play tonight?",
            "Analyze my gaming taste",
            "How long to beat Far Cry 5?",
            "What to play first from my backlog?",
          ];
    }
    if (lang === "ru") {
      return isCinema
        ? [
            "Что посмотреть сегодня вечером?",
            "Проанализируй мой киновкус",
            "О чём фильм Интерстеллар?",
            "Посоветуй триллер с крутым финалом",
          ]
        : [
            "Во что поиграть сегодня вечером?",
            "Проанализируй мой игровой вкус",
            "Сколько часов занимает Far Cry 5?",
            "Что пройти из бэклога первым?",
          ];
    }
    return isCinema
      ? [
          "Що подивитись сьогодні ввечері?",
          "Проаналізуй мій кіносмак",
          "Про що фільм Інтерстеллар?",
          "Порадь трилер із крутим фіналом",
        ]
      : [
          "Що пограти сьогодні ввечері?",
          "Проаналізуй мій ігровий смак",
          "Скільки годин займає Far Cry 5?",
          "Що пройти з мого беклогу найпершим?",
        ];
  }, [isCinema, lang]);

  const renderFormattedText = (text = "") => {
    const safeText = String(text || "");
    const lines = safeText
      .split("\n")
      .map((l) => l.trim())
      .filter((line) => {
        if (!line) return false;
        // Відсікаємо технічні лінії ---, ***, ===, порожні слеші // та розділювачі таблиць
        if (/^([-*_]{2,}|\/{2,}|\|[-:\s|]+\|)$/.test(line)) return false;
        return true;
      });

    const formatInline = (str) => {
      // Прибираємо ##, ### або // на початку рядка
      const cleaned = str
        .replace(/^#{1,6}\s*/, "")
        .replace(/^\/\/\s*/, "");

      const parts = cleaned.split(/(\*\*.*?\*\*)/g);
      return parts.map((part, partIdx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={partIdx} className="font-extrabold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={partIdx}>{part}</span>;
      });
    };

    return lines.map((line, lineIdx) => {
      const isHeading = /^#{1,6}\s+/.test(line);
      const isBullet = /^[-*•]\s+/.test(line);
      const normalizedLine = isBullet ? line.replace(/^[-*•]\s+/, "• ") : line;

      if (isHeading) {
        return (
          <div
            key={lineIdx}
            className={`font-extrabold text-white text-sm sm:text-[15px] ${
              lineIdx > 0 ? "mt-3.5 mb-1" : "mb-1"
            }`}
          >
            {formatInline(normalizedLine)}
          </div>
        );
      }

      return (
        <p
          key={lineIdx}
          className={`${lineIdx > 0 ? "mt-2" : ""} ${
            isBullet ? "pl-2 text-gray-200" : ""
          }`}
        >
          {formatInline(normalizedLine)}
        </p>
      );
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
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
              className={`p-2.5 rounded-2xl border ${isCinema ? "bg-rose-500/15 border-rose-400/30 text-rose-300" : "bg-indigo-500/15 border-indigo-400/30 text-indigo-300"}`}
            >
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isCinema ? t("nav_ai_cinema") : t("nav_ai")}
              </h3>
              <p className="text-[11px] text-gray-400">{t("ai_sub")}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {aiMessages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setAiMessages([{ role: "ai", text: initialGreeting }])
                }
                className="text-[11px] text-gray-400 hover:text-white px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
              >
                {t("ai_clear")}
              </button>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 flex-1 min-h-[280px]">
          {aiMessages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[86%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                  m.role === "user"
                    ? isCinema
                      ? "bg-rose-600 text-white"
                      : "bg-indigo-600 text-white"
                    : "bg-white/[0.05] border border-white/10 text-gray-200"
                }`}
              >
                {renderFormattedText(m.text)}
              </div>
            </div>
          ))}
          {isAiThinking && (
            <div
              className={`text-xs animate-pulse px-2 flex items-center gap-2 ${isCinema ? "text-rose-300" : "text-indigo-300"}`}
            >
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{t("ai_thinking")}</span>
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
                  ? "hover:bg-rose-500/20 hover:border-rose-400/40"
                  : "hover:bg-indigo-500/20 hover:border-indigo-400/40"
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
            placeholder={isCinema ? t("ai_ph_movies") : t("ai_ph_games")}
            className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500/60"
          />
          <button
            type="submit"
            disabled={isAiThinking}
            className={`px-4 py-2.5 rounded-xl text-white font-semibold text-xs flex items-center gap-1.5 transition-all ${
              isCinema
                ? "bg-rose-600 hover:bg-rose-500"
                : "bg-indigo-500 hover:bg-indigo-600"
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function HomeModals({
  isFilterModalOpen,
  setIsFilterModalOpen,
  isCinemaView,
  localSearch,
  setLocalSearch,
  selectedMediaType,
  setSelectedMediaType,
  sortBy,
  setSortBy,
  selectedYearRange,
  setSelectedYearRange,
  selectedGenre,
  setSelectedGenre,
  availableGenres,
  resetAllFilters,
  filteredMovieItems,
  filteredItems,
  isProfileOpen,
  setIsProfileOpen,
  activeAccent,
  favoriteGame,
  renderAvatar,
  username,
  stats,
  profile,
  setProfile,
  achTab,
  setAchTab,
  unlockedCount,
  achievements,
  unlockedMovieCount,
  movieAchievements,
  activeAchievementsList,
  handleSaveProfile,
  customAvatarUrl,
  setCustomAvatarUrl,
  items,
  isSavingProfile,
  isTop100Open,
  setIsTop100Open,
  handleBulkImportTopMovies,
  top100Search,
  setTop100Search,
  isLoadingTop100,
  top100Movies,
  movieItems,
  handleAddGame,
  isAiOpen,
  setIsAiOpen,
  isPlaylistModalOpen,
  setIsPlaylistModalOpen,
  handleCreatePlaylist,
  plTitle,
  setPlTitle,
  plDesc,
  setPlDesc,
  plTheme,
  setPlTheme,
  plSearchQuery,
  setPlSearchQuery,
  libraryForPlaylistPicker,
  plSelectedGames,
  toggleSelectGameForPlaylist,
  isSavingPlaylist,
  isTierListOpen,
  setIsTierListOpen,
  tierGroups,
  selectedGame,
  setSelectedGame,
  handleSaveDetails,
  sliderStyle,
  ratingInput,
  setRatingInput,
  seasonInput,
  setSeasonInput,
  episodeInput,
  setEpisodeInput,
  totalEpisodesInput,
  setTotalEpisodesInput,
  playtimeInput,
  setPlaytimeInput,
  handleAddSessionHours,
  commentInput,
  setCommentInput,
  isSavingDetails,
  isSteamModalOpen,
  setIsSteamModalOpen,
  handleSteamUnlink,
  handleSteamSync,
  steamInput,
  setSteamInput,
  isSyncingSteam,
  isRouletteOpen,
  setIsRouletteOpen,
  rouletteGame,
  isSpinning,
  startRoulette,
  handleUpdateStatus,
}) {
  const { t, lang, changeLanguage, setLang } = useTranslation();

  const handleLanguageSwitch = (code) => {
    if (typeof changeLanguage === "function") changeLanguage(code);
    else if (typeof setLang === "function") setLang(code);
  };

  return (
    <>
      {/* ВЕЛИКЕ МОДАЛЬНЕ ВІКНО ФІЛЬТРІВ */}
      <AnimatePresence>
        {isFilterModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsFilterModalOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0e0e14] border border-white/15 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-2xl border ${isCinemaView ? "bg-rose-500/15 border-rose-400/30 text-rose-400" : "bg-cyan-500/15 border-cyan-400/30 text-cyan-400"}`}
                  >
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-white">
                      {isCinemaView
                        ? "Фільтри та Сортування Кіно"
                        : "Фільтри та Сортування Ігор"}
                    </h3>
                    <p className="text-xs text-gray-400">
                      Налаштуй відображення своєї колекції за жанрами, роками та
                      рейтингом
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsFilterModalOpen(false)}
                  className="text-gray-400 hover:text-white p-1.5"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Пошук за назвою у твоїй колекції
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    placeholder="Введи частину назви..."
                    className="w-full bg-black/60 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {isCinemaView && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
                    Формат
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "all", label: "Усі формати" },
                      { id: "movie", label: "🎬 Фільми" },
                      { id: "series", label: "📺 Серіали" },
                      { id: "anime", label: "✨ Аніме" },
                    ].map((fItem) => (
                      <button
                        key={fItem.id}
                        type="button"
                        onClick={() => setSelectedMediaType(fItem.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                          selectedMediaType === fItem.id
                            ? "bg-rose-500/25 text-white border-rose-400 shadow-md"
                            : "bg-white/[0.03] text-gray-400 border-white/10 hover:text-white hover:bg-white/[0.06]"
                        }`}
                      >
                        {fItem.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
                  {t("filter_sort")}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: "default", label: "За замовчуванням" },
                    { id: "hours", label: "За годинами ↓" },
                    { id: "rating", label: "За твоєю оцінкою ↓" },
                    { id: "metacritic", label: "За оцінкою критиків ↓" },
                    { id: "year_new", label: "Спочатку новіші" },
                    { id: "year_old", label: "Спочатку старіші" },
                    { id: "title", label: "За алфавітом (А–Я)" },
                  ].map((sItem) => (
                    <button
                      key={sItem.id}
                      type="button"
                      onClick={() => setSortBy(sItem.id)}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                        sortBy === sItem.id
                          ? isCinemaView
                            ? "bg-rose-500/25 text-white border-rose-400"
                            : "bg-indigo-500/25 text-white border-indigo-400"
                          : "bg-white/[0.03] text-gray-400 border-white/10 hover:text-white hover:bg-white/[0.06]"
                      }`}
                    >
                      {sItem.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
                  {t("filter_year")}
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "all", label: t("year_all") },
                    { id: "2020s", label: "2020 – 2026" },
                    { id: "2010s", label: "2010 – 2019" },
                    { id: "2000s", label: "2000 – 2009" },
                    { id: "classic", label: t("year_classic") },
                  ].map((yItem) => (
                    <button
                      key={yItem.id}
                      type="button"
                      onClick={() => setSelectedYearRange(yItem.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                        selectedYearRange === yItem.id
                          ? isCinemaView
                            ? "bg-rose-500/25 text-white border-rose-400"
                            : "bg-indigo-500/25 text-white border-indigo-400"
                          : "bg-white/[0.03] text-gray-400 border-white/10 hover:text-white hover:bg-white/[0.06]"
                      }`}
                    >
                      {yItem.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
                  {t("filter_genre")}
                </label>
                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
                  <button
                    type="button"
                    onClick={() => setSelectedGenre("all")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      selectedGenre === "all"
                        ? isCinemaView
                          ? "bg-rose-500/25 text-white border-rose-400"
                          : "bg-indigo-500/25 text-white border-indigo-400"
                        : "bg-white/[0.03] text-gray-400 border-white/10 hover:text-white"
                    }`}
                  >
                    {t("genre_all")}
                  </button>
                  {availableGenres.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGenre(g)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        selectedGenre === g
                          ? isCinemaView
                            ? "bg-rose-500/25 text-white border-rose-400"
                            : "bg-indigo-500/25 text-white border-indigo-400"
                          : "bg-white/[0.03] text-gray-400 border-white/10 hover:text-white"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/10 gap-3">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-bold transition-all"
                >
                  {t("filter_clear_all")}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterModalOpen(false)}
                  className={`px-6 py-2.5 rounded-xl text-white text-xs sm:text-sm font-extrabold shadow-lg transition-all ${
                    isCinemaView
                      ? "bg-rose-600 hover:bg-rose-500"
                      : "bg-indigo-500 hover:bg-indigo-600"
                  }`}
                >
                  Показати результати (
                  {isCinemaView
                    ? filteredMovieItems.length
                    : filteredItems.length}
                  )
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* МОДАЛЬНЕ ВІКНО ПРОФІЛЮ */}
      <AnimatePresence>
        {isProfileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsProfileOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#0e0e13] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl shadow-2xl relative"
            >
              <div
                className={`relative h-40 sm:h-48 overflow-hidden bg-gradient-to-br ${activeAccent.glow}`}
              >
                {favoriteGame?.imageUrl && (
                  <img
                    src={favoriteGame.imageUrl}
                    alt={favoriteGame.title}
                    className="w-full h-full object-cover opacity-35 blur-[2px] scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e13] via-[#0e0e13]/60 to-transparent" />
                <button
                  onClick={() => setIsProfileOpen(false)}
                  className="absolute top-4 right-4 bg-black/50 hover:bg-white/20 text-white p-2 rounded-full border border-white/10 transition-colors z-10"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-4">
                    {renderAvatar(
                      "w-16 h-16 sm:w-20 sm:h-20",
                      "w-8 h-8 sm:w-10 sm:h-10",
                    )}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                          {username || "Геймер"}
                        </h2>
                        <span
                          className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${activeAccent.ring} ${activeAccent.badge}`}
                        >
                          РІВЕНЬ {stats.level}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-indigo-300 font-medium mt-0.5">
                        {profile.customTitle}
                      </p>
                    </div>
                  </div>
                  <div className="w-full sm:w-48 bg-black/60 p-2.5 rounded-2xl border border-white/10">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-gray-400 font-semibold">
                        Досвід (XP)
                      </span>
                      <span className="text-white font-bold">
                        {stats.currentLevelXp} / 200 XP
                      </span>
                    </div>
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${stats.xpProgress}%` }}
                        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-6">
                <div className="flex items-center justify-between bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs sm:text-sm font-bold text-gray-200">
                      Мова інтерфейсу / Language
                    </span>
                  </div>
                  <div className="flex items-center bg-black/60 p-1 rounded-full border border-white/10 gap-1">
                    {[
                      { code: "uk", label: "UA Українська" },
                      { code: "en", label: "EN English" },
                      { code: "ru", label: "RU Русский" },
                    ].map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => handleLanguageSwitch(l.code)}
                        className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition-all ${
                          lang === l.code
                            ? "bg-indigo-500 text-white shadow-sm"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-3.5">
                    <div className="inline-flex bg-black/60 p-1 rounded-2xl border border-white/10 gap-1">
                      <button
                        type="button"
                        onClick={() => setAchTab("games")}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                          achTab === "games"
                            ? "bg-indigo-500 text-white shadow-sm"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        <Gamepad2 className="w-3.5 h-3.5" />
                        <span>
                          Ачівки Ігор ({unlockedCount}/{achievements.length})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAchTab("movies")}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                          achTab === "movies"
                            ? "bg-rose-600 text-white shadow-sm"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>
                          Ачівки Кіно ({unlockedMovieCount}/
                          {movieAchievements.length})
                        </span>
                      </button>
                    </div>
                    <span className="text-[11px] text-gray-500">
                      Загальний досвід: {stats.xp} XP
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
                    {activeAchievementsList.map((ach) => (
                      <div
                        key={ach.id}
                        className={`p-3 rounded-2xl border flex items-center gap-3 ${
                          ach.unlocked
                            ? achTab === "movies"
                              ? "bg-[#1a1115] border-rose-400/40"
                              : "bg-[#151520] border-indigo-400/35"
                            : "bg-white/[0.02] border-white/[0.06] opacity-55"
                        }`}
                      >
                        <div
                          className={`p-2.5 rounded-xl shrink-0 ${ach.unlocked ? "bg-amber-400/20 text-amber-300 border border-amber-400/30" : "bg-white/5 text-gray-500"}`}
                        >
                          <ach.icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white truncate">
                              {ach.title}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${ach.unlocked ? "bg-emerald-500/20 text-emerald-300" : "bg-white/5 text-gray-500"}`}
                            >
                              {ach.unlocked ? "Відкрито" : ach.progress}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400 truncate mt-0.5">
                            {ach.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleSaveProfile}
                  className="space-y-4 pt-4 border-t border-white/10"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-300">
                    Кастомізація акаунта
                  </div>
                  <div>
                    <div className="grid grid-cols-6 gap-2 mb-2.5">
                      {AVATAR_PRESETS.map((preset) => (
                        <button
                          type="button"
                          key={preset.id}
                          onClick={() => {
                            setCustomAvatarUrl("");
                            setProfile({ ...profile, avatar: preset.id });
                          }}
                          className={`p-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all ${profile.avatar === preset.id && !customAvatarUrl ? "bg-white/15 border-white/40 scale-105" : "bg-white/[0.03] border-white/10 hover:bg-white/[0.07]"}`}
                        >
                          <div
                            className={`w-8 h-8 rounded-full bg-gradient-to-tr ${preset.gradient} flex items-center justify-center`}
                          >
                            <preset.icon className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-[9px] text-gray-300 truncate w-full text-center">
                            {preset.label.split(" ")[0]}
                          </span>
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={customAvatarUrl}
                      onChange={(e) => setCustomAvatarUrl(e.target.value)}
                      placeholder="Або встав безпечне HTTPS-посилання (Steam, Imgur, GitHub, Gravatar)..."
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500/60"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1.5">
                        Твій титул
                      </label>
                      <input
                        type="text"
                        maxLength={32}
                        value={profile.customTitle}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            customTitle: e.target.value,
                          })
                        }
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500/60 mb-1.5"
                      />
                      <div className="flex flex-wrap gap-1">
                        {TITLE_PRESETS.map((tItem) => (
                          <button
                            type="button"
                            key={tItem}
                            onClick={() =>
                              setProfile({ ...profile, customTitle: tItem })
                            }
                            className="text-[10px] bg-white/5 hover:bg-white/10 text-gray-300 px-2 py-0.5 rounded-lg border border-white/5"
                          >
                            {tItem}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1.5">
                        Улюблений тайтл на банері
                      </label>
                      <select
                        value={profile.favoriteGameId}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            favoriteGameId: e.target.value,
                          })
                        }
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500/60"
                      >
                        <option value="">Без банера</option>
                        {items.map((g) => (
                          <option key={g._id} value={g._id}>
                            {g.title}
                          </option>
                        ))}
                      </select>
                      <label className="block text-[11px] text-gray-400 mt-3 mb-1.5">
                        Колір акценту
                      </label>
                      <div className="flex gap-2">
                        {ACCENT_THEMES.map((theme) => (
                          <button
                            type="button"
                            key={theme.id}
                            onClick={() =>
                              setProfile({ ...profile, accentColor: theme.id })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-all ${profile.accentColor === theme.id ? `${theme.badge} ${theme.ring}` : "bg-white/5 text-gray-400 border-white/10"}`}
                          >
                            {theme.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsProfileOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white"
                    >
                      {t("btn_close")}
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-500 hover:bg-indigo-600 text-white flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" /> {t("modal_save")}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* МОДАЛЬНЕ ВІКНО КАТАЛОГУ "ТОП-100 НАЙПОПУЛЯРНІШИХ ФІЛЬМІВ" */}
      <AnimatePresence>
        {isTop100Open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsTop100Open(false)}
            className="fixed inset-0 bg-black/85 backdrop-blur-xl z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-[#0e0e14] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-white/10">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                    <Trophy className="w-6 h-6 text-amber-400" />
                    Плейлист: Топ-100 найпопулярніших фільмів
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Додавай світові кінохіти до своєї колекції в один клік без
                    ручного пошуку
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleBulkImportTopMovies}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Додати одразу 10 хітів у План</span>
                  </button>
                  <button
                    onClick={() => setIsTop100Open(false)}
                    className="p-2 text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="my-3 relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={top100Search}
                  onChange={(e) => setTop100Search(e.target.value)}
                  placeholder="Швидкий пошук серед 100 найкращих фільмів..."
                  className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex-1 overflow-y-auto pr-1">
                {isLoadingTop100 ? (
                  <div className="py-20 text-center text-sm text-gray-400">
                    Завантажуємо сотню найкращих фільмів з бази TMDB...
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {top100Movies
                      .filter(
                        (m) =>
                          !top100Search.trim() ||
                          m.title
                            .toLowerCase()
                            .includes(top100Search.toLowerCase()),
                      )
                      .map((movie, idx) => {
                        const alreadyAdded = movieItems.some(
                          (i) =>
                            i.title.toLowerCase() === movie.title.toLowerCase(),
                        );
                        return (
                          <div
                            key={movie.rawgId || idx}
                            className="bg-[#12121a] border border-white/10 rounded-2xl overflow-hidden flex flex-col"
                          >
                            <div className="relative aspect-[3/4] bg-black">
                              <img
                                src={movie.imageUrl}
                                alt={movie.title}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute top-2 left-2 bg-black/85 px-2 py-0.5 rounded-lg text-[10px] font-black text-amber-300">
                                #{idx + 1}
                              </div>
                              {movie.metacritic && (
                                <div className="absolute top-2 right-2 bg-black/85 px-2 py-0.5 rounded-lg text-[10px] font-bold text-emerald-400">
                                  ★ {movie.metacritic}
                                </div>
                              )}
                            </div>
                            <div className="p-2.5 flex flex-col flex-1">
                              <h4
                                className="text-xs font-bold text-white line-clamp-1"
                                title={movie.title}
                              >
                                {movie.title}
                              </h4>
                              <p className="text-[10px] text-gray-400 mb-2">
                                {movie.releaseYear} • {movie.genres?.join(", ")}
                              </p>
                              {alreadyAdded ? (
                                <div className="mt-auto py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-[10px] font-bold text-center">
                                  ✓ У колекції
                                </div>
                              ) : (
                                <div className="mt-auto flex gap-1">
                                  <button
                                    onClick={() =>
                                      handleAddGame(movie, "backlog")
                                    }
                                    className="flex-1 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white text-[10px] font-bold transition-all"
                                  >
                                    + {t("st_m_backlog")}
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleAddGame(movie, "completed")
                                    }
                                    className="px-2 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white text-[10px] font-bold transition-all"
                                    title="Вже бачив"
                                  >
                                    ✓
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAiOpen && (
          <AiModal
            onClose={() => setIsAiOpen(false)}
            mode={isCinemaView ? "movies" : "games"}
          />
        )}
      </AnimatePresence>

      {/* СТВОРЕННЯ ПЛЕЙЛИСТА */}
      <AnimatePresence>
        {isPlaylistModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsPlaylistModalOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#0e0e14] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-extrabold text-white">
                  {t("comm_create_playlist")}
                </h3>
                <button
                  onClick={() => setIsPlaylistModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreatePlaylist} className="space-y-4">
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={plTitle}
                  onChange={(e) => setPlTitle(e.target.value)}
                  placeholder="Назва плейлиста..."
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  maxLength={500}
                  value={plDesc}
                  onChange={(e) => setPlDesc(e.target.value)}
                  placeholder="Короткий опис..."
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(PLAYLIST_THEMES).map(([key, cfg]) => (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setPlTheme(key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${plTheme === key ? "bg-indigo-500/25 text-white border-indigo-400" : "bg-white/5 text-gray-400 border-white/10"}`}
                    >
                      {cfg.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={plSearchQuery}
                  onChange={(e) => setPlSearchQuery(e.target.value)}
                  placeholder="Пошук у твоїй колекції..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                />
                <div className="max-h-52 overflow-y-auto space-y-1.5 border border-white/10 rounded-2xl p-2 bg-black/30">
                  {libraryForPlaylistPicker.map((g) => {
                    const isSelected = plSelectedGames.some(
                      (x) => x.title === g.title,
                    );
                    return (
                      <button
                        type="button"
                        key={g._id}
                        onClick={() => toggleSelectGameForPlaylist(g)}
                        className={`w-full flex items-center justify-between p-2 rounded-xl border text-left ${isSelected ? "bg-indigo-500/25 border-indigo-400/50 text-white" : "border-white/5 text-gray-300"}`}
                      >
                        <span className="text-xs font-bold truncate">
                          {g.title}
                        </span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-indigo-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="submit"
                    disabled={isSavingPlaylist}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-500 text-white"
                  >
                    {t("btn_publish")}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ТІР-ЛІСТ */}
      <AnimatePresence>
        {isTierListOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsTierListOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-[#0e0e13] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-extrabold text-white">
                  {isCinemaView
                    ? "Тір-ліст Кіновсесвіту"
                    : "Персональний Тір-ліст"}
                </h3>
                <button
                  onClick={() => setIsTierListOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-3">
                {tierGroups.map((group) => (
                  <div
                    key={group.tier}
                    className="flex bg-[#14141c] border border-white/10 rounded-2xl overflow-hidden min-h-[76px]"
                  >
                    <div
                      className={`w-16 sm:w-24 bg-gradient-to-br ${group.color} flex flex-col items-center justify-center shrink-0 p-2`}
                    >
                      <span className="text-2xl font-black">{group.tier}</span>
                      <span className="text-[9px] font-bold text-center">
                        {group.label}
                      </span>
                    </div>
                    <div className="p-2.5 flex flex-wrap items-center gap-2 flex-1">
                      {group.games.map((g) => (
                        <div
                          key={g._id}
                          className="flex items-center gap-2 bg-black/60 border border-white/10 pr-2.5 rounded-xl overflow-hidden"
                        >
                          <img
                            src={g.imageUrl}
                            alt={g.title}
                            className="w-10 h-12 object-cover"
                          />
                          <div className="text-xs font-bold text-white max-w-[120px] truncate">
                            {g.title}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ДЕТАЛІ ГРИ / ФІЛЬМУ */}
      <AnimatePresence>
        {selectedGame && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedGame(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-xl z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-[#0e0e13] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-white/10">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={
                      selectedGame.imageUrl ||
                      "https://via.placeholder.com/120x160/1a1a1a/ffffff?text=Cover"
                    }
                    alt={selectedGame.title}
                    onError={(e) => {
                      if (e.target.src.includes("library_600x900.jpg"))
                        e.target.src = e.target.src.replace(
                          "library_600x900.jpg",
                          "header.jpg",
                        );
                    }}
                    className="w-16 h-24 sm:w-20 sm:h-28 object-cover rounded-2xl border border-white/15 shadow-lg shrink-0 bg-black"
                  />
                  <div className="min-w-0">
                    <h2 className="text-lg sm:text-2xl font-extrabold text-white truncate">
                      {selectedGame.title}
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      {selectedGame.releaseYear
                        ? `${selectedGame.releaseYear} • `
                        : ""}
                      {(selectedGame.genres || []).join(", ") ||
                        (selectedGame.mediaType === "game" ? "Гра" : "Кіно")}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-2.5">
                      {selectedGame.metacritic && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold">
                          ★ {selectedGame.metacritic}
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 text-xs font-semibold">
                        {selectedGame.playtime || 0} {t("hours_short")}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedGame(null)}
                  className="text-gray-400 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveDetails} className="space-y-4">
                <div className="bg-white/[0.02] border border-white/[0.08] rounded-2xl p-4 text-center">
                  <div
                    style={{
                      color: sliderStyle.color,
                      textShadow: sliderStyle.textShadow,
                    }}
                    className="text-4xl font-black mb-2"
                  >
                    {ratingInput ? `${ratingInput} / 10` : "—"}
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={ratingInput || 5}
                    onChange={(e) => setRatingInput(parseFloat(e.target.value))}
                    style={{
                      accentColor: sliderStyle.accentHex,
                      background:
                        "linear-gradient(to right, #ef4444 0%, #f59e0b 50%, #10b981 100%)",
                    }}
                    className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
                  />
                </div>
                {(selectedGame.mediaType === "series" ||
                  selectedGame.mediaType === "anime") && (
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-gray-400">Сезон</label>
                      <input
                        type="number"
                        min="1"
                        value={seasonInput}
                        onChange={(e) => setSeasonInput(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400">Серія</label>
                      <input
                        type="number"
                        min="0"
                        value={episodeInput}
                        onChange={(e) => setEpisodeInput(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400">
                        Всього серій
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={totalEpisodesInput}
                        onChange={(e) => setTotalEpisodesInput(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>
                )}
                <div>
                  <label className="text-xs text-gray-400">
                    Години ({playtimeInput} {t("hours_short")})
                  </label>
                  <div className="flex flex-wrap gap-1.5 my-2">
                    {[0.5, 1, 2, 3, 5].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => handleAddSessionHours(h)}
                        className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-indigo-500/30 border border-white/10 text-xs font-semibold text-gray-200"
                      >
                        +{h} {t("hours_short")}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100000"
                    value={playtimeInput}
                    onChange={(e) => setPlaytimeInput(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <textarea
                  rows="2"
                  maxLength={2000}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder={t("modal_notes_ph")}
                  className="w-full bg-black/50 border border-white/10 rounded-2xl p-3 text-sm text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedGame(null)}
                    className="px-4 py-2 rounded-xl text-xs text-gray-400"
                  >
                    {t("modal_cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingDetails}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-500 text-white"
                  >
                    {t("modal_save")}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STEAM МОДАЛКА */}
      <AnimatePresence>
        {isSteamModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSteamModalOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-xl z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#0e0e13] border border-white/15 rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">
                  Синхронізація зі Steam
                </h3>
                <button
                  onClick={() => setIsSteamModalOpen(false)}
                  className="text-gray-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {profile.steamSynced && (
                <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-300">
                    🟢 Steam підключено
                  </span>
                  <button
                    type="button"
                    onClick={handleSteamUnlink}
                    className="bg-red-500/20 hover:bg-red-500/40 text-red-300 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
                  >
                    Від'єднати
                  </button>{" "}
                </div>
              )}
              <form onSubmit={handleSteamSync} className="space-y-4">
                <input
                  type="text"
                  required
                  value={steamInput}
                  onChange={(e) => setSteamInput(e.target.value)}
                  placeholder="https://steamcommunity.com/id/твій_нік"
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={isSyncingSteam}
                  className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold text-sm"
                >
                  {isSyncingSteam
                    ? "Синхронізуємо..."
                    : "Оновити та синхронізувати"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* РУЛЕТКА */}
      <AnimatePresence>
        {isRouletteOpen && rouletteGame && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isSpinning && setIsRouletteOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#0e0e13] border border-white/15 rounded-3xl p-6 text-center shadow-2xl"
            >
              <div className="relative w-44 aspect-[3/4] mx-auto rounded-2xl overflow-hidden mb-4 bg-black">
                <img
                  src={rouletteGame.imageUrl}
                  alt={rouletteGame.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-xl font-extrabold text-white mb-4">
                {rouletteGame.title}
              </h3>
              {!isSpinning && (
                <div className="flex gap-3">
                  <button
                    onClick={startRoulette}
                    className="flex-1 py-2.5 rounded-xl bg-white/5 text-sm text-gray-300"
                  >
                    Ще раз
                  </button>
                  <button
                    onClick={() => {
                      handleUpdateStatus(
                        null,
                        rouletteGame._id,
                        "playing",
                        rouletteGame.title,
                      );
                      setIsRouletteOpen(false);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-indigo-500 text-sm font-semibold text-white"
                  >
                    Почати
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}