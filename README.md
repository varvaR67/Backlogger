# Backlogger 🎮🎬

> **Універсальний трекер відеоігор, фільмів, серіалів та аніме з живою синхронізацією Steam, базою TMDB, ШІ-консультантом на базі Groq та системою гейміфікації (XP, рівні, ачівки).**

---

## 🌟 Основні можливості

- **Ігрова бібліотека (RAWG & Steam)**: пошук серед 500k+ відеоігор через RAWG API, прив'язка профілю Steam та автоматичний імпорт награних годин.
- **Кіновсесвіт (TMDB)**: база кіно, серіалів та аніме, трекер переглянутих сезонів і серій із кнопкою `+1 серія`, інтерактивний каталог «Топ-100 фільмів».
- **ШІ-Порадник (Groq AI)**: інтелектуальний помічник на базі Llama 3 для підбору тайтлів на вечір, аналізу смаку та сюжетів.
- **Гейміфікація та XP**: єдина система підрахунку досвіду за додані тайтли, проходження, рецензії, лайки та години гри/перегляду.
- **Тір-лісти**: автоматична побудова S / A / B / C / D рейтингів на основі виставлених оцінок (1–10).
- **Спільнота**: публічні авторські плейлисти, обговорення з коментарями, глобальний лідерборд гравців та стрічка живих відгуків.
- **Багатомовність (i18n)**: повна підтримка української (`uk`), англійської (`en`) та російської (`ru`) мов.

---

## 🛠 Технологічний стек

### Backend
- **Платформа**: [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/)
- **База даних**: [MongoDB](https://www.mongodb.com/) + [Mongoose](https://mongoosejs.com/)
- **Безпека & Авторизація**: JWT (JSON Web Tokens), `bcryptjs`, захист від rate-limit
- **Штучний інтелект**: [Groq Cloud SDK](https://groq.com/) (моделі Llama 3)
- **Зовнішні API**: Steam Web API, RAWG Video Games Database API, The Movie Database (TMDB) API
- **Архітектура**: Чиста шарова архітектура (`routes/` → `controllers/` → `services/` → `repositories/` → `models/`)

### Frontend
- **Фреймворк**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Маршрутизація**: [React Router v7](https://reactrouter.com/)
- **Управління станом**: [Zustand v5](https://github.com/pmndrs/zustand)
- **Стилізація**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Анімації & Іконки**: [Framer Motion](https://www.framer.com/motion/) + [Lucide React](https://lucide.dev/)
- **Сповіщення**: [React Hot Toast](https://react-hot-toast.com/)
- **API Клієнт**: [Axios](https://axios-http.com/) з перехоплювачами токенів та автологаутом при 401

---

## 📁 Структура проєкту

```text
Backlogger/
├── backend/
│   ├── src/
│   │   ├── config/          # Підключення до MongoDB
│   │   ├── controllers/     # Обробники HTTP-запитів
│   │   ├── middlewares/     # Auth, RateLimit, ValidateObjectId
│   │   ├── models/          # Mongoose схеми (User, Item, Playlist, Discussion)
│   │   ├── repositories/    # Шар чистих запитів до бази даних
│   │   ├── routes/          # RESTful ендпоінти API
│   │   ├── services/        # Бізнес-логіка (Auth, Steam, Items, Catalog, AI)
│   │   ├── utils/           # Формула XP, нормалізація назв, константи
│   │   └── server.js        # Вхідна точка сервера
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/             # HTTP-шар Axios (authApi, usersApi, itemsApi, aiApi...)
│   │   ├── components/      # UI-компоненти (Navbar, Footer, Layout, StatsBar, MediaCard...)
│   │   │   ├── community/   # Спільнота (Leaderboard, Discussions, Playlists, Feed)
│   │   │   └── modals/      # Модальні вікна (Auth, Profile, Steam, Ai, Details, Delete)
│   │   ├── pages/           # Сторінки (Landing, Games, Cinema, Community, Profile, TierList)
│   │   ├── store/           # Zustand стори (useAuth, useItems, useCommunity, useFilter, useUi)
│   │   ├── i18n.js          # Локалізація (uk / en / ru)
│   │   ├── App.jsx          # Роутинг додатку та глобальні модалки
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

---

## 🚀 Встановлення та запуск

### 1. Клонування репозиторію
```bash
git clone https://github.com/your-username/Backlogger.git
cd Backlogger
```

### 2. Налаштування змінних оточення

#### `backend/.env`:
```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/backlogger
JWT_SECRET=your_super_secret_jwt_key
STEAM_API_KEY=your_steam_api_key
RAWG_API_KEY=your_rawg_api_key
TMDB_API_KEY=your_tmdb_api_key
GROQ_API_KEY=your_groq_api_key
```

#### `frontend/.env.development`:
```env
VITE_API_URL=http://localhost:5001
```

### 3. Запуск Backend
```bash
cd backend
npm install
npm run dev
```
Сервер запуститься на `http://localhost:5001`.

### 4. Запуск Frontend
```bash
cd frontend
npm install
npm run dev
```
Клієнт буде доступний за адресою `http://localhost:5173`.

---

## 🔌 REST API Маршрути

| Метод | Ендпоінт | Опис |
|---|---|---|
| `POST` | `/api/auth/register` | Реєстрація нового користувача |
| `POST` | `/api/auth/login` | Вхід та отримання JWT токена |
| `GET` | `/api/users/me` | Отримання власного профілю та підрахованого XP |
| `PATCH` | `/api/users/me` | Оновлення аватара та акцентного кольору |
| `GET` | `/api/users/leaderboard` | Зал слави гравців за рейтингом XP |
| `POST` | `/api/users/me/steam` | Синхронізація бібліотеки Steam |
| `DELETE` | `/api/users/me/steam` | Від'єднання акаунта Steam |
| `GET` | `/api/users/me/steam-status`| Отримання статусу підключення Steam (read-only) |
| `GET` | `/api/items` | Отримання всіх тайтлів колекції користувача |
| `POST` | `/api/items` | Додавання нового тайтла до колекції |
| `PATCH` | `/api/items/:id` | Оновлення статусу, оцінки, нотаток або годин |
| `DELETE` | `/api/items/:id` | Видалення тайтла з колекції |
| `POST` | `/api/items/:id/likes` | Перемикання лайка на тайтлі |
| `GET` | `/api/items/feed` | Стрічка останніх дій та рецензій спільноти |
| `GET` | `/api/catalog/games` | Пошук ігор через RAWG API |
| `GET` | `/api/catalog/media` | Пошук фільмів, серіалів та аніме через TMDB |
| `GET` | `/api/catalog/top-movies` | Топ-100 популярних фільмів |
| `GET` | `/api/catalog/trending` | Трендові новинки індустрії |
| `GET` | `/api/playlists` | Отримання публічних авторських плейлистів |
| `POST` | `/api/playlists` | Створення нового плейлиста |
| `DELETE` | `/api/playlists/:id` | Видалення плейлиста |
| `POST` | `/api/playlists/:id/likes`| Лайк плейлиста |
| `GET` | `/api/discussions` | Отримання списку тем для обговорення |
| `POST` | `/api/discussions` | Створення нової теми |
| `POST` | `/api/discussions/:id/replies` | Додавання відповіді/коментаря до теми |
| `POST` | `/api/ai/chat` | Спілкування з ШІ-порадником на Groq API |

---

## 🏆 Ліцензія
Проєкт розроблено з гордістю в Україні 🇺🇦. Відкрито для некомерційного використання.

