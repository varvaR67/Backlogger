// frontend/src/constants/homeData.js
import {
  Zap, Ghost, Rocket, Crown, Sword, Shield, Gamepad2, Layers,
  Trophy, Award, Star, Sparkles, Clock, Flame, MessageSquare,
  RefreshCw, Film, Tv
} from 'lucide-react';

export const AVATAR_PRESETS = [
  { id: 'cyber', label: 'Кібер-самурай', icon: Zap, gradient: 'from-indigo-500 to-purple-600' },
  { id: 'ghost', label: 'Неоновий привид', icon: Ghost, gradient: 'from-fuchsia-500 to-pink-600' },
  { id: 'rocket', label: 'Зоряний пілот', icon: Rocket, gradient: 'from-cyan-500 to-blue-600' },
  { id: 'crown', label: 'Король платини', icon: Crown, gradient: 'from-amber-400 to-orange-600' },
  { id: 'sword', label: 'Мисливець на босів', icon: Sword, gradient: 'from-rose-500 to-red-700' },
  { id: 'shield', label: 'Страж колекції', icon: Shield, gradient: 'from-emerald-400 to-teal-600' },
];

export const ALLOWED_AVATAR_DOMAINS = [
  'steamstatic.com',
  'akamaihd.net',
  'gravatar.com',
  'githubusercontent.com',
  'imgur.com',
  'discordapp.com',
  'googleusercontent.com',
  'tmdb.org',
  'rawg.io'
];

export function isSafeAvatarUrl(val) {
  if (typeof val !== 'string' || !val.startsWith('https://')) return false;
  try {
    const parsed = new URL(val);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_AVATAR_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

export const ACCENT_THEMES = [
  { id: 'indigo', label: 'Індиго', ring: 'border-indigo-400/40', badge: 'bg-indigo-500/20 text-indigo-300', glow: 'from-indigo-600/30 to-purple-600/20' },
  { id: 'emerald', label: 'Смарагд', ring: 'border-emerald-400/40', badge: 'bg-emerald-500/20 text-emerald-300', glow: 'from-emerald-600/30 to-teal-600/20' },
  { id: 'rose', label: 'Кібер-рожевий', ring: 'border-rose-400/40', badge: 'bg-rose-500/20 text-rose-300', glow: 'from-rose-600/30 to-pink-600/20' },
  { id: 'amber', label: 'Золотий неон', ring: 'border-amber-400/40', badge: 'bg-amber-500/20 text-amber-300', glow: 'from-amber-500/30 to-orange-600/20' },
  { id: 'cyan', label: 'Крижаний неон', ring: 'border-cyan-400/40', badge: 'bg-cyan-500/20 text-cyan-300', glow: 'from-cyan-500/30 to-blue-600/20' },
];

export const PLAYLIST_THEMES = {
  indigo: { label: 'Індиго', gradient: 'from-indigo-950/65 via-[#111118] to-[#0b0b10]', border: 'border-indigo-500/30 hover:border-indigo-400/60' },
  rose: { label: 'Багряний', gradient: 'from-rose-950/65 via-[#141014] to-[#0b0b10]', border: 'border-rose-500/30 hover:border-rose-400/60' },
  emerald: { label: 'Смарагд', gradient: 'from-emerald-950/65 via-[#0f1614] to-[#0b0b10]', border: 'border-emerald-500/30 hover:border-emerald-400/60' },
  amber: { label: 'Золотий', gradient: 'from-amber-950/65 via-[#16130e] to-[#0b0b10]', border: 'border-amber-500/30 hover:border-amber-400/60' }
};

export const TITLE_PRESETS = [
  'Дослідник всесвітів',
  'Мисливець за платиною',
  'Повелитель беклогу',
  'Кібер-легенда',
  'Нічний геймер',
  'Критик індустрії'
];

export const DEFAULT_PLAYLISTS = [
  {
    _id: 'default_souls',
    title: 'Хардкор та Темне Фентезі',
    curator: 'Спільнота Backlogger',
    category: 'games',
    desc: 'Безжальні боси, глибокий лор та випробування реакції для справжніх майстрів',
    theme: 'rose',
    likes: [],
    isDefault: true,
    games: [
      { title: 'Elden Ring', releaseYear: 2022, metacritic: 96, genres: ['RPG', 'Souls-like'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/1245620/library_600x900.jpg' },
      { title: 'DARK SOULS™ III', releaseYear: 2016, metacritic: 89, genres: ['RPG', 'Action'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/374320/library_600x900.jpg' },
      { title: 'Sekiro™: Shadows Die Twice', releaseYear: 2019, metacritic: 90, genres: ['Action', 'Adventure'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/814380/library_600x900.jpg' },
      { title: 'Lies of P', releaseYear: 2023, metacritic: 80, genres: ['Action', 'RPG'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/1627720/library_600x900.jpg' }
    ]
  },
  {
    _id: 'default_story',
    title: 'Епічні сюжети на 100+ годин',
    curator: 'Вибір редакції',
    category: 'games',
    desc: 'Масштабні відкриті світи та історії, в яких легко загубитися на цілий місяць',
    theme: 'indigo',
    likes: [],
    isDefault: true,
    games: [
      { title: 'The Witcher 3: Wild Hunt', releaseYear: 2015, metacritic: 93, genres: ['RPG', 'Adventure'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/292030/library_600x900.jpg' },
      { title: 'Red Dead Redemption 2', releaseYear: 2018, metacritic: 97, genres: ['Action', 'Adventure'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/1174180/library_600x900.jpg' },
      { title: "Baldur's Gate 3", releaseYear: 2023, metacritic: 96, genres: ['RPG', 'Strategy'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/1086940/library_600x900.jpg' },
      { title: 'Cyberpunk 2077', releaseYear: 2020, metacritic: 86, genres: ['RPG', 'Sci-Fi'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/1091500/library_600x900.jpg' }
    ]
  },
  {
    _id: 'default_ua',
    title: 'Атмосфера Зони та Постапокаліпсису',
    curator: 'Український вибір',
    category: 'games',
    desc: 'Виживання серед аномалій, зруйнованих міст і суворих випробувань',
    theme: 'emerald',
    likes: [],
    isDefault: true,
    games: [
      { title: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl', releaseYear: 2024, metacritic: 84, genres: ['Shooter', 'Survival'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/1643320/library_600x900.jpg' },
      { title: 'Metro Exodus', releaseYear: 2019, metacritic: 82, genres: ['Shooter', 'Action'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/412020/library_600x900.jpg' },
      { title: 'Fallout 4', releaseYear: 2015, metacritic: 87, genres: ['RPG', 'Post-apocalyptic'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/377160/library_600x900.jpg' },
      { title: 'DayZ', releaseYear: 2018, metacritic: 68, genres: ['Survival', 'Shooter'], imageUrl: 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/221100/library_600x900.jpg' }
    ]
  },
  {
    _id: 'default_cinema_scifi',
    title: 'Наукова фантастика, що зриває дах',
    curator: 'Кіноклуб Backlogger',
    category: 'movies',
    desc: 'Космос, часові парадокси та філософські світи майбутнього',
    theme: 'rose',
    likes: [],
    isDefault: true,
    games: [
      { title: 'Інтерстеллар', mediaType: 'movie', releaseYear: 2014, metacritic: 87, genres: ['Фантастика', 'Драма'], runtimeMinutes: 169, imageUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg' },
      { title: 'Початок', mediaType: 'movie', releaseYear: 2010, metacritic: 84, genres: ['Фантастика', 'Екшн'], runtimeMinutes: 148, imageUrl: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg' },
      { title: 'Дюна: Частина друга', mediaType: 'movie', releaseYear: 2024, metacritic: 83, genres: ['Фантастика', 'Пригоди'], runtimeMinutes: 166, imageUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg' },
      { title: 'Той, хто біжить по лезу 2049', mediaType: 'movie', releaseYear: 2017, metacritic: 81, genres: ['Фантастика', 'Трилер'], runtimeMinutes: 164, imageUrl: 'https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg' }
    ]
  },
  {
    _id: 'default_cinema_series',
    title: 'Легендарні серіали з оцінкою 9.5+',
    curator: 'Вибір Кіноманів',
    category: 'movies',
    desc: 'Серіали, від яких неможливо відірватися до фінального сезону',
    theme: 'amber',
    likes: [],
    isDefault: true,
    games: [
      { title: 'Пуститися берега', mediaType: 'series', releaseYear: 2008, metacritic: 95, genres: ['Драма', 'Кримінал'], runtimeMinutes: 47, totalEpisodes: 62, imageUrl: 'https://image.tmdb.org/t/p/w500/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg' },
      { title: 'Чорнобиль', mediaType: 'series', releaseYear: 2019, metacritic: 94, genres: ['Драма', 'Історія'], runtimeMinutes: 60, totalEpisodes: 5, imageUrl: 'https://image.tmdb.org/t/p/w500/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg' },
      { title: 'Справжній детектив', mediaType: 'series', releaseYear: 2014, metacritic: 87, genres: ['Детектив', 'Кримінал'], runtimeMinutes: 55, totalEpisodes: 24, imageUrl: 'https://image.tmdb.org/t/p/w500/cuV2O5ZyDLHSOWzg3nLVljp1ubw.jpg' },
      { title: 'Атака титанів', mediaType: 'anime', releaseYear: 2013, metacritic: 91, genres: ['Аніме', 'Екшн'], runtimeMinutes: 24, totalEpisodes: 89, imageUrl: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg' }
    ]
  },
  {
    _id: 'default_cinema_thrillers',
    title: 'Психологічні трилери з несподіваним фіналом',
    curator: 'Спільнота Кіно',
    category: 'movies',
    desc: 'Фільми, які тримають у напрузі і змушують переосмислити все наприкінці',
    theme: 'indigo',
    likes: [],
    isDefault: true,
    games: [
      { title: 'Острів проклятих', mediaType: 'movie', releaseYear: 2010, metacritic: 82, genres: ['Трилер', 'Детектив'], runtimeMinutes: 138, imageUrl: 'https://image.tmdb.org/t/p/w500/4GDy0PHYX3VRXUtwK5ysFbg3kEx.jpg' },
      { title: 'Бійцівський клуб', mediaType: 'movie', releaseYear: 1999, metacritic: 84, genres: ['Драма', 'Трилер'], runtimeMinutes: 139, imageUrl: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg' },
      { title: 'Сім', mediaType: 'movie', releaseYear: 1995, metacritic: 83, genres: ['Кримінал', 'Детектив'], runtimeMinutes: 127, imageUrl: 'https://image.tmdb.org/t/p/w500/6yoghtyTpznpBik8EngEmJskVUO.jpg' },
      { title: 'Престиж', mediaType: 'movie', releaseYear: 2006, metacritic: 82, genres: ['Драма', 'Трилер'], runtimeMinutes: 130, imageUrl: 'https://image.tmdb.org/t/p/w500/bdN3gXuIZYaJP7ftKK2sU0nPtEA.jpg' }
    ]
  }
];

export const DEFAULT_CINEMA_TRENDS = [
  { rawgId: 'c_1', title: 'Інтерстеллар', mediaType: 'movie', releaseYear: 2014, metacritic: 87, genres: ['Фантастика', 'Драма'], runtimeMinutes: 169, imageUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg' },
  { rawgId: 'c_2', title: 'Дюна: Частина друга', mediaType: 'movie', releaseYear: 2024, metacritic: 83, genres: ['Фантастика', 'Пригоди'], runtimeMinutes: 166, imageUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg' },
  { rawgId: 'c_3', title: 'Пуститися берега', mediaType: 'series', releaseYear: 2008, metacritic: 95, genres: ['Драма', 'Кримінал'], runtimeMinutes: 47, totalEpisodes: 62, imageUrl: 'https://image.tmdb.org/t/p/w500/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg' },
  { rawgId: 'c_4', title: 'Атака титанів', mediaType: 'anime', releaseYear: 2013, metacritic: 91, genres: ['Аніме', 'Екшн'], runtimeMinutes: 24, totalEpisodes: 89, imageUrl: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg' },
  { rawgId: 'c_5', title: 'Острів проклятих', mediaType: 'movie', releaseYear: 2010, metacritic: 82, genres: ['Трилер', 'Детектив'], runtimeMinutes: 138, imageUrl: 'https://image.tmdb.org/t/p/w500/4GDy0PHYX3VRXUtwK5ysFbg3kEx.jpg' },
  { rawgId: 'c_6', title: 'Бійцівський клуб', mediaType: 'movie', releaseYear: 1999, metacritic: 84, genres: ['Драма', 'Трилер'], runtimeMinutes: 139, imageUrl: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg' }
];

export function getRatingColorStyles(ratingVal) {
  if (!ratingVal) return { color: '#9ca3af', textShadow: 'none', accentHex: '#6366f1', percent: 0 };
  const num = Math.max(1, Math.min(10, Number(ratingVal)));
  const ratio = (num - 1) / 9;
  const hue = Math.round(ratio * 138);
  const color = `hsl(${hue}, 90%, 56%)`;
  const glow = `hsla(${hue}, 95%, 52%, 0.55)`;
  return { color, textShadow: `0 0 22px ${glow}, 0 0 8px ${glow}`, accentHex: color, percent: Math.round(ratio * 100) };
}

export function buildGameAchievements(stats, steamSynced) {
  return [
    { id: 'first_game', title: 'Перший крок', desc: 'Додати першу гру до своєї колекції', unlocked: stats.ownedTotal >= 1, progress: `${Math.min(stats.ownedTotal, 1)}/1`, icon: Gamepad2 },
    { id: 'collector', title: 'Колекціонер', desc: 'Зібрати 5 або більше ігор у бібліотеці', unlocked: stats.ownedTotal >= 5, progress: `${Math.min(stats.ownedTotal, 5)}/5`, icon: Layers },
    { id: 'librarian', title: 'Хранитель бібліотеки', desc: 'Розширити колекцію до 25 ігор', unlocked: stats.ownedTotal >= 25, progress: `${Math.min(stats.ownedTotal, 25)}/25`, icon: Shield },
    { id: 'tycoon', title: 'Ігровий магнат', desc: 'Зібрати масштабну колекцію зі 100+ ігор', unlocked: stats.ownedTotal >= 100, progress: `${Math.min(stats.ownedTotal, 100)}/100`, icon: Crown },
    { id: 'finisher', title: 'До фінальних титрів', desc: 'Пройти свою першу гру до кінця', unlocked: stats.completed >= 1, progress: `${Math.min(stats.completed, 1)}/1`, icon: Trophy },
    { id: 'platinum_hunter', title: 'Мисливець за платиною', desc: 'Повністю пройти 5 ігор', unlocked: stats.completed >= 5, progress: `${Math.min(stats.completed, 5)}/5`, icon: Award },
    { id: 'completion_legend', title: 'Легенда проходжень', desc: 'Довести до фіналу 15 ігор', unlocked: stats.completed >= 15, progress: `${Math.min(stats.completed, 15)}/15`, icon: Sword },
    { id: 'critic', title: 'Суворий критик', desc: 'Виставити особисту оцінку 5 іграм', unlocked: stats.ratedCount >= 5, progress: `${Math.min(stats.ratedCount, 5)}/5`, icon: Star },
    { id: 'expert', title: 'Експерт індустрії', desc: 'Оцінити 15 різних проєктів у колекції', unlocked: stats.ratedCount >= 15, progress: `${Math.min(stats.ratedCount, 15)}/15`, icon: Sparkles },
    { id: 'masterpiece', title: 'Десять із десяти!', desc: 'Поставити оцінку 9.5 або 10 шедевру', unlocked: stats.perfectTenCount >= 1, progress: `${Math.min(stats.perfectTenCount, 1)}/1`, icon: Zap },
    { id: 'time_lord', title: 'Володар часу', desc: 'Награти сумарно понад 50 годин у іграх', unlocked: stats.totalHours >= 50, progress: `${Math.min(Math.round(stats.totalHours), 50)}/50 год`, icon: Clock },
    { id: 'cybersport', title: 'Кіберспортсмен', desc: 'Награти 100+ годин в одній грі', unlocked: stats.maxGameHours >= 100, progress: `${Math.min(Math.round(stats.maxGameHours), 100)}/100 год`, icon: Flame },
    { id: 'veteran', title: 'Ветеран геймінгу', desc: 'Перетнути позначку у 500 годин загального нальоту', unlocked: stats.totalHours >= 500, progress: `${Math.min(Math.round(stats.totalHours), 500)}/500 год`, icon: Rocket },
    { id: 'time_titan', title: 'Титан часу', desc: 'Награти легендарні 1000+ годин у бібліотеці', unlocked: stats.totalHours >= 1000, progress: `${Math.min(Math.round(stats.totalHours), 1000)}/1000 год`, icon: Ghost },
    { id: 'writer', title: 'Літописець', desc: 'Залишити особисті нотатки до 3 ігор', unlocked: stats.commentedCount >= 3, progress: `${Math.min(stats.commentedCount, 3)}/3`, icon: MessageSquare },
    { id: 'steam_link', title: 'Синхронізований', desc: 'Підключити та синхронізувати бібліотеку Steam', unlocked: Boolean(steamSynced), progress: steamSynced ? 'Виконано' : '0/1', icon: RefreshCw }
  ];
}

export function buildMovieAchievements(movieStats) {
  return [
    { id: 'm_first', title: 'Перший кіносеанс', desc: 'Додати перший фільм, серіал або аніме до колекції', unlocked: movieStats.ownedTotal >= 1, progress: `${Math.min(movieStats.ownedTotal, 1)}/1`, icon: Film },
    { id: 'm_collector', title: 'Кіноколекціонер', desc: 'Зібрати 5 або більше тайтлів у кіновсесвіті', unlocked: movieStats.ownedTotal >= 5, progress: `${Math.min(movieStats.ownedTotal, 5)}/5`, icon: Layers },
    { id: 'm_archivist', title: 'Хранитель кінотеки', desc: 'Розширити свою кіноколекцію до 25 тайтлів', unlocked: movieStats.ownedTotal >= 25, progress: `${Math.min(movieStats.ownedTotal, 25)}/25`, icon: Shield },
    { id: 'm_mogul', title: 'Магнат Голлівуду', desc: 'Зібрати масштабну колекцію зі 100+ фільмів та серіалів', unlocked: movieStats.ownedTotal >= 100, progress: `${Math.min(movieStats.ownedTotal, 100)}/100`, icon: Crown },
    { id: 'm_finisher', title: 'Після фінальних титрів', desc: 'Повністю переглянути перший фільм або серіал', unlocked: movieStats.completed >= 1, progress: `${Math.min(movieStats.completed, 1)}/1`, icon: Trophy },
    { id: 'm_buff', title: 'Справжній кіноман', desc: 'Переглянути до кінця 10 фільмів або серіалів', unlocked: movieStats.completed >= 10, progress: `${Math.min(movieStats.completed, 10)}/10`, icon: Award },
    { id: 'm_jury', title: 'Почесне журі фестивалю', desc: 'Довести до фіналу 30 кінострічок', unlocked: movieStats.completed >= 30, progress: `${Math.min(movieStats.completed, 30)}/30`, icon: Sword },
    { id: 'm_binge', title: 'Ще одну серію і спати', desc: 'Відмітити 10+ переглянутих серій у серіалах чи аніме', unlocked: movieStats.totalEpisodesWatched >= 10, progress: `${Math.min(movieStats.totalEpisodesWatched, 10)}/10 серій`, icon: Tv },
    { id: 'm_otaku', title: 'Майстер аніме', desc: 'Додати 3 або більше аніме-тайтлів до колекції', unlocked: movieStats.animeCount >= 3, progress: `${Math.min(movieStats.animeCount, 3)}/3`, icon: Sparkles },
    { id: 'm_critic', title: 'Кінокритик', desc: 'Виставити особисту оцінку 5 фільмам чи серіалам', unlocked: movieStats.ratedCount >= 5, progress: `${Math.min(movieStats.ratedCount, 5)}/5`, icon: Star },
    { id: 'm_oscar', title: 'Академік Оскара', desc: 'Оцінити 15 різних проєктів у кіновсесвіті', unlocked: movieStats.ratedCount >= 15, progress: `${Math.min(movieStats.ratedCount, 15)}/15`, icon: Award },
    { id: 'm_cinema', title: 'Absolute Cinema!', desc: 'Поставити оцінку 9.5 або 10 кіношедевру', unlocked: movieStats.perfectTenCount >= 1, progress: `${Math.min(movieStats.perfectTenCount, 1)}/1`, icon: Zap },
    { id: 'm_popcorn', title: 'Запас попкорну', desc: 'Провести сумарно 25+ годин за переглядом кіно', unlocked: movieStats.totalHours >= 25, progress: `${Math.min(Math.round(movieStats.totalHours), 25)}/25 год`, icon: Clock },
    { id: 'm_marathon', title: 'Кіномарафонець', desc: 'Перетнути позначку у 100 годин перегляду', unlocked: movieStats.totalHours >= 100, progress: `${Math.min(Math.round(movieStats.totalHours), 100)}/100 год`, icon: Flame },
    { id: 'm_legend', title: 'Легенда кінозалу', desc: 'Набрати епічні 300+ годин у кіновсесвіті', unlocked: movieStats.totalHours >= 300, progress: `${Math.min(Math.round(movieStats.totalHours), 300)}/300 год`, icon: Rocket },
    { id: 'm_reviewer', title: 'Рецензент', desc: 'Залишити текстові враження до 3 фільмів чи серіалів', unlocked: movieStats.commentedCount >= 3, progress: `${Math.min(movieStats.commentedCount, 3)}/3`, icon: MessageSquare }
  ];
}