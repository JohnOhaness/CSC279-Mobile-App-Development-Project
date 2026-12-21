# GameLibrarian

A full-stack mobile app for tracking your video game library. Users register and log in, then add, edit, search, filter and delete the games they own, are playing, have finished or want to buy. Their stats appear on the Home and Profile screens, and Steam news and deals are shown for games in their library.

- **Mobile app:** React Native, Expo, Expo Router (the root of this repository)
- **Backend:** Node.js and Express (`backend/`)
- **Database:** PostgreSQL on Supabase, accessed with Prisma

> **Submitted commit:** `TODO: paste the final commit hash here (git rev-parse --short HEAD)`

---

## Contents

1. [Project structure](#project-structure)
2. [Requirements](#requirements)
3. [Setup](#setup)
4. [Creating accounts for testing](#creating-accounts-for-testing)
5. [Testing environment](#testing-environment)
6. [Implemented features](#implemented-features)
7. [Known limitations](#known-limitations)
8. [AI-use statement](#ai-use-statement)

---

## Project structure

```
GameLibrarian/
├── src/                      Expo app
│   ├── app/                  Screens (Expo Router file-based routes)
│   │   ├── _layout.jsx       Providers and protected routes (logged in vs logged out)
│   │   ├── login.jsx         Sign in / create account
│   │   ├── settings.jsx      Preferences
│   │   └── (tabs)/           Home, News, Library, Profile
│   ├── api/                  API client: config.js (API address), client.js (fetch wrapper),
│   │                         auth.js, games.js, session.js (secure token storage)
│   ├── context/              AuthContext (user + token), SettingsContext
│   ├── library/              LibraryContext (games from the API), Steam helpers
│   ├── components/           Reusable UI (GameCard, GameFormModal, ...)
│   └── theme/
├── backend/                  Express API
│   ├── prisma/
│   │   ├── schema.prisma     User and Game models
│   │   ├── migrations/       SQL migrations
│   │   └── seed.js           Demo users and games (npm run db:seed)
│   ├── src/
│   │   ├── server.js         Starts the server (checks DB and JWT secret)
│   │   ├── app.js            Express app, routes and middleware
│   │   ├── routes/           authRoutes.js, gameRoutes.js, steamRoutes.js
│   │   ├── middleware/       requireAuth.js, validate.js, errorHandler.js, notFound.js
│   │   ├── validation/       Zod schemas
│   │   ├── lib/prisma.js     Shared Prisma Client
│   │   └── utils/            HttpError, JWT helpers
│   └── .env.example
├── .env.example              Expo app config (API address)
└── README.md
```

---

## Requirements

- Node.js 20 or newer (tested with Node 24) and npm
- A PostgreSQL database. A free [Supabase](https://supabase.com) project works.
- To run the app: the **Expo Go** app on a phone, an Android emulator, an iOS simulator, or a web browser

---

## Setup

### 1. Install dependencies

From the repository root:

```bash
npm install            # Expo app
cd backend
npm install            # Express API
```

### 2. Configure the backend environment

```bash
cd backend
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
```

Fill in `backend/.env`:

| Variable         | What to put there                                                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`           | Port for the API. Default `4000`.                                                                                                            |
| `DATABASE_URL`   | Supabase **Transaction pooler** URI (port 6543) with `?pgbouncer=true` at the end. The running API uses this one.                            |
| `DIRECT_URL`     | Supabase **Session pooler** URI (port 5432). Prisma migrations use this one.                                                                 |
| `JWT_SECRET`     | A long random string used to sign login tokens. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | How long a login lasts, e.g. `7d`.                                                                                                           |

To find both database URIs in Supabase, open your project, click **Connect**, then choose **ORMs → Prisma**. Replace `[YOUR-PASSWORD]` with your database password. If the password contains special characters, URL-encode them (`@` → `%40`, `#` → `%23`).

`.env` is ignored by Git. Never commit it.

### 3. Prepare the database and generate the Prisma Client

From `backend/`:

```bash
npx prisma migrate deploy   # create the tables from prisma/migrations
npx prisma generate         # generate the Prisma Client
```

Shortcuts: `npm run db:deploy` and `npm run db:generate`. `npm install` also runs `prisma generate` automatically.

Optional: fill the database with demo accounts and games (see [Creating accounts for testing](#creating-accounts-for-testing)):

```bash
npm run db:seed          # runs prisma/seed.js (same as npx prisma db seed)
```

During development, after changing `schema.prisma`, run `npm run db:migrate` (`prisma migrate dev`) to create and apply a new migration. `npm run db:studio` opens Prisma Studio to browse the data.

### 4. Start the backend

From `backend/`:

```bash
npm run dev     # restarts on file changes
# or
npm start
```

You should see:

```
Connected to the database
GameLibrarian API listening on http://localhost:4000
```

Check it at <http://localhost:4000/api/health>. The server listens on all network interfaces, so a phone on the same Wi-Fi can reach it.

### 5. Configure the API address for the mobile app

The app finds the backend in this order (see `src/api/config.js`):

1. **`EXPO_PUBLIC_API_URL`** in the root `.env`, if it is set.
2. Otherwise, the computer running the Expo dev server, on port 4000. This makes **Expo Go on a physical phone work with no configuration**, as long as the phone and computer are on the same Wi-Fi.
3. Otherwise, `http://localhost:4000/api`. On the Android emulator this is `http://10.0.2.2:4000/api`, because that is the computer's address from inside the emulator.

To set the address yourself:

```bash
cp .env.example .env    # in the repository root
```

| Where the app runs       | `EXPO_PUBLIC_API_URL`                                                                                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Physical phone (Expo Go) | `http://<your computer's LAN IP>:4000/api`, e.g. `http://192.168.1.20:4000/api`. Find the IP with `ipconfig` (Windows) or `ipconfig getifaddr en0` (macOS). |
| Android emulator         | `http://10.0.2.2:4000/api`                                                                                                                                  |
| iOS simulator / web      | `http://localhost:4000/api`                                                                                                                                 |

If a phone can't connect:

- Check that the phone and computer are on the same network.
- Check that the Windows firewall allows Node.js on private networks, port 4000.
- Open `http://<LAN IP>:4000/api/health` in the phone's browser to test the connection.

After changing `.env`, restart Expo with `npx expo start -c`.

### 6. Start the Expo app

From the repository root, with the backend running:

```bash
npx expo start
```

Then scan the QR code with Expo Go, or press `a` (Android emulator), `i` (iOS simulator) or `w` (web).

---

## Creating accounts for testing

The database starts empty. You can either load the demo accounts or create your own.

**Demo accounts (seed):** from `backend/`, run `npm run db:seed`. This creates 8 accounts, each with its own library of games: real Steam games (so News and Deals work) plus a few Switch, PlayStation, Xbox and mobile titles. The games cover every status and have dates spread over the last six months, so Home and Profile show real stats. Every demo account uses the password **`Password123!`**.

| Email                | Library                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `alex@example.com`   | 10 games, mostly action RPGs (Elden Ring, Baldur's Gate 3, ...)  |
| `sam@example.com`    | 7 games, cozy and Switch (Stardew Valley, Zelda, ...)            |
| `jordan@example.com` | 7 games, multiplayer (Counter-Strike 2, Deep Rock Galactic, ...) |
| `taylor@example.com` | 8 games, roguelikes (Slay the Spire, Hades, Balatro, ...)        |
| `morgan@example.com` | 5 games, builders (Factorio, RimWorld, ...)                      |
| `riley@example.com`  | 6 games, PlayStation and mobile (God of War, Persona 5, ...)     |
| `casey@example.com`  | 5 games, story RPGs (Cyberpunk 2077, Disco Elysium, ...)         |
| `jamie@example.com`  | Empty library, to show the empty-state screens                   |

The seed can be run again at any time. It resets these demo accounts' games to the list in `prisma/seed.js`, and doesn't touch any other account. Use two of these accounts to show that each user only sees and changes their own games.

**In the app:** on the login screen tap **New here? Create an account**, enter an email and a password, confirm the password and tap **Create account**. The password needs at least 8 characters, including a number and a symbol, e.g. `Test1234!`. After registering you are logged in straight away.

**From a terminal**, for example to create a second account for the permission demo:

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"tester2@example.com","password":"Test1234!"}'
```

PowerShell:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/auth/register -ContentType "application/json" -Body '{"email":"tester2@example.com","password":"Test1234!"}'
```

---

## Testing environment

- **Platform / device:** Samsung Galaxy A16, Android 16
- **Expo environment:** Expo Go, Expo SDK 58, started with `npx expo start`
- **Backend:** run locally on Windows 11 with Node.js 24, connected to Supabase PostgreSQL
- The web build (`npx expo start --web`) was also used during development to test the API integration.

---

## Implemented features

- **Accounts:** register, log in and log out against the database. Passwords are hashed with bcrypt, and a JWT keeps the user logged in after the app restarts.
- **Game library (CRUD through the API):** add, view, edit and delete games, each with title, platform, status, hours played, notes, cover image and an "all achievements" flag.
- **Game details screen:** tapping a game opens a page that loads it with `GET /games/:id` and shows its banner, stats, notes and latest Steam news, with Edit and Delete.
- **Search, filter and sort:** search by title, filter by status (each filter shows how many games it matches) and sort by newest, A–Z or most played. "See all" on Home opens the Library on the matching filter. The API also supports `?search=` and `?status=`.
- **Ownership:** every user sees and changes only their own games, enforced on the server.
- **Consistent state:** all screens share the same game list through `LibraryContext`, so a change in the Library appears straight away on Home and Profile.
- **Feedback:**
  - loading indicators, plus an error screen with **Try again** when the server can't be reached
  - validation and server messages shown in the forms, such as a duplicate title or a weak password; in the game form, problems are highlighted on the field they belong to
  - a "Discard changes?" question before closing a form with unsaved input, and a confirmation before logging out
  - a "session expired" message on the login screen when the API rejects the saved token
  - a show/hide password button on the login and register form
  - pull to refresh on Home and the Library
  - empty-library and no-results messages
  - a confirmation after a game is added, saved or deleted
  - a confirmation dialog before deleting
- **Steam integration:** find a game on Steam to fill in the title, cover and Steam id. News and deals are shown for games in your library.
- **Home and Profile:** library stats, completion rate, milestones and insights.
- **Settings:** Steam store region, English-only news, display name and the default status for new games. These are device preferences and are stored locally. A **Connection** section shows the API address the app uses and has a **Test connection** button that calls `GET /health`.

---

## Known limitations

- **Settings** (region, news language, display name, default status) are stored on the device, not in the database, so they don't follow the user to another phone.
- **Logout only affects the device.** JWTs are stateless, so a copied token stays valid until it expires (7 days by default). There are no refresh tokens and no server-side token revocation.
- **Deleted accounts:** protected routes trust a valid token without checking the database, so a deleted account's token isn't rejected straight away. It can't do anything useful: its games are deleted with the account, adding a game returns `401`, and the app's start-up check (`GET /auth/me`) logs it out.
- **No password reset or email verification.**
- **Search in the app** filters the list already loaded from the API, so results appear instantly while typing. The server-side `?search=` and `?status=` filters exist but the Library screen doesn't use them.
- **No pagination:** the whole library loads in one request, which is fine for personal libraries but not for very large ones.
- **Steam search, News and Deals** use Steam's unofficial public endpoints (through the backend), so they depend on Steam being available and could break if Valve changes them.
- **Web build:** the token is stored in the browser's local storage, because SecureStore is native only. The web build was used for development; the target is the mobile app.
- **Local backend only:** the API isn't deployed, so the phone must be on the same network as the computer running it.

---

## AI-use statement

I used AI to help me understand the concepts, write the read me, and make the diagrams.
