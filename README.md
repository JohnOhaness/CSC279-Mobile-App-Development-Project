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
5. [API endpoints](#api-endpoints)
6. [Authentication and permissions](#authentication-and-permissions)
7. [Database relationship diagram](#database-relationship-diagram)
8. [Screen-flow diagram](#screen-flow-diagram)
9. [Screenshots](#screenshots)
10. [Testing environment](#testing-environment)
11. [Implemented features](#implemented-features)
12. [Known limitations](#known-limitations)
13. [AI-use statement](#ai-use-statement)
14. [Creating the submission ZIP](#creating-the-submission-zip)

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

| Variable | What to put there |
|---|---|
| `PORT` | Port for the API. Default `4000`. |
| `DATABASE_URL` | Supabase **Transaction pooler** URI (port 6543) with `?pgbouncer=true` at the end. The running API uses this one. |
| `DIRECT_URL` | Supabase **Session pooler** URI (port 5432). Prisma migrations use this one. |
| `JWT_SECRET` | A long random string used to sign login tokens. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | How long a login lasts, e.g. `7d`. |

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

| Where the app runs | `EXPO_PUBLIC_API_URL` |
|---|---|
| Physical phone (Expo Go) | `http://<your computer's LAN IP>:4000/api`, e.g. `http://192.168.1.20:4000/api`. Find the IP with `ipconfig` (Windows) or `ipconfig getifaddr en0` (macOS). |
| Android emulator | `http://10.0.2.2:4000/api` |
| iOS simulator / web | `http://localhost:4000/api` |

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

| Email | Library |
|---|---|
| `alex@example.com` | 10 games, mostly action RPGs (Elden Ring, Baldur's Gate 3, ...) |
| `sam@example.com` | 7 games, cozy and Switch (Stardew Valley, Zelda, ...) |
| `jordan@example.com` | 7 games, multiplayer (Counter-Strike 2, Deep Rock Galactic, ...) |
| `taylor@example.com` | 8 games, roguelikes (Slay the Spire, Hades, Balatro, ...) |
| `morgan@example.com` | 5 games, builders (Factorio, RimWorld, ...) |
| `riley@example.com` | 6 games, PlayStation and mobile (God of War, Persona 5, ...) |
| `casey@example.com` | 5 games, story RPGs (Cyberpunk 2077, Disco Elysium, ...) |
| `jamie@example.com` | Empty library, to show the empty-state screens |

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

## API endpoints

Base URL: `http://<host>:4000/api`

Every response uses the same JSON shape:

```jsonc
// success
{ "success": true, "data": { ... } }
// error
{ "success": false, "error": { "message": "Readable message", "details": { "errors": [{ "field": "title", "message": "..." }] } } }
```

| Method | Path | Auth | Body / query | Success | Errors |
|---|---|---|---|---|---|
| GET | `/health` | No | | `200 { status }` | |
| POST | `/auth/register` | No | `{ email, password }` | `201 { user, token }` | `400` invalid input, `409` email already registered |
| POST | `/auth/login` | No | `{ email, password }` | `200 { user, token }` | `400` invalid input, `401` wrong email or password |
| GET | `/auth/me` | **Bearer token** | | `200 { user }` | `401` missing, invalid or expired token |
| GET | `/games` | **Bearer token** | Query: `?search=<text>&status=<status>` (both optional) | `200 { games }`, only the user's own games, newest first | `400` invalid status, `401` |
| GET | `/games/:id` | **Bearer token** | | `200 { game }` | `400` invalid id, `401`, `404` not found or not yours |
| POST | `/games` | **Bearer token** | `{ title, platform?, status?, notes?, coverUrl?, steamAppId?, hoursPlayed?, allAchievements? }` | `201 { game }` | `400` invalid input, `401`, `409` you already have this title |
| PUT | `/games/:id` | **Bearer token** | Any of the fields above (at least one) | `200 { game }` | `400`, `401`, `404` not found or not yours, `409` duplicate title |
| DELETE | `/games/:id` | **Bearer token** | | `200 { id }` | `400`, `401`, `404` not found or not yours |
| GET | `/steam/search` | **Bearer token** | Query: `?term=<text>&start=<n>` (empty term = top sellers) | `200` Steam search results | `400`, `401`, `502` Steam unavailable |
| GET | `/steam/suggest` | **Bearer token** | Query: `?term=<text>` | `200` Steam quick search | `400`, `401`, `502` |
| GET | `/steam/prices` | **Bearer token** | Query: `?appids=<id,id,...>&cc=<country>` (up to 50 ids) | `200` Steam prices | `400`, `401`, `502` |
| GET | `/steam/news` | **Bearer token** | Query: `?appid=<id>&count=<1-20>` | `200` Steam news posts | `400`, `401`, `502` |

- `status` is one of `backlog`, `playing`, `completed`, `dropped`, `wishlist`.
- Protected routes need the header `Authorization: Bearer <token>`, using the token returned by register or login.
- `user` objects contain only `id`, `email` and `createdAt`. Password hashes are never returned.
- The `/steam/*` routes fetch from Steam's public store and news endpoints on the server. Steam doesn't send CORS headers, so a browser (the Expo web build) can't call it directly. Only those fixed Steam URLs can be reached, so the routes aren't an open proxy.
- Malformed JSON returns `400`, unknown routes return `404`, and unexpected errors return `500` with a general message. The details are only logged on the server.

**Validation (Zod):** each route validates its body, query or URL params with the schemas in `backend/src/validation/`, using the `validate()` middleware. Fields that aren't in a schema are dropped, so a client can't set `userId` or `id`. Examples of the rules: the title is required (1–200 characters), hours played must be a number from 0 to 100000, the cover must be a valid URL, and a new password must have 8–72 characters with a number and a symbol.

---

## Authentication and permissions

1. **Register:** the password is validated and then hashed with **bcrypt** (10 salt rounds) before it is saved. Only the hash is stored, in `User.passwordHash`.
2. **Login:** `bcrypt.compare` checks the entered password against the saved hash. If it matches, the API returns a **JWT** signed with `JWT_SECRET`. The token contains the user id (`sub`) and expires after `JWT_EXPIRES_IN`. A wrong email and a wrong password give the same `401` message, so nobody can use login to find out which emails are registered.
3. **Token verification:** `backend/src/middleware/requireAuth.js` reads `Authorization: Bearer <token>` and verifies the signature and expiry with `jsonwebtoken`. If the token is valid, the user id from the token (`sub`) is made available as `req.user.id`. The middleware doesn't query the database, so protected requests stay fast; the signature proves the token was issued by this server. Every `/games` and `/steam` route uses this middleware. `GET /auth/me`, which the app calls when it opens, also loads the user from the database, so a deleted account gets `401 This account no longer exists.`
4. **Ownership check:** each game query includes the logged-in user's id, for example `prisma.game.findFirst({ where: { id, userId: req.user.id } })` in `findOwnGame()`. If the game belongs to someone else, the API returns `404 Game not found` before anything is changed. Changing the id in the URL therefore can't read, edit or delete another user's game. New games always get `userId` from the token, never from the request body.

   To show this with two accounts: log in as user B, then send `PUT /api/games/<id of user A's game>` with B's token. The response is `404`, and A's game is unchanged.

5. **In the app:** `AuthContext` (`src/context/AuthContext.jsx`) shares `user`, `token`, `login`, `register` and `logout` with every screen.
   - The token is saved in the phone's encrypted storage with **expo-secure-store**. The web build uses AsyncStorage instead.
   - When the app opens, it calls `GET /auth/me` to check the saved token. A `401` logs the user out.
   - `LibraryContext` reads the token from `AuthContext` and sends it with every games request.
   - `_layout.jsx` uses `Stack.Protected` so that only logged-in users can reach the tabs.
   - **Logout** clears the saved token and the in-memory state, and returns to the login screen.

Secrets stay out of the app: database credentials and `JWT_SECRET` exist only in `backend/.env`. The only value the app has is the public API address.

---

## Database relationship diagram

One **User** has many **Games**, and each Game belongs to exactly one User (`Game.userId` → `User.id`). Deleting a user also deletes their games (`onDelete: Cascade`).

```mermaid
erDiagram
    User ||--o{ Game : "owns"

    User {
        Int      id            PK
        String   email         "unique"
        String   passwordHash
        DateTime createdAt
    }

    Game {
        Int        id              PK
        String     title           "unique per user"
        String     platform
        GameStatus status          "backlog | playing | completed | dropped | wishlist"
        String     notes
        String     coverUrl        "nullable"
        Int        steamAppId      "nullable"
        Float      hoursPlayed     "nullable"
        Boolean    allAchievements
        DateTime   completedAt     "nullable, set by the server"
        DateTime   createdAt
        DateTime   updatedAt
        Int        userId          FK
    }
```

Constraints:

- `User.email` is unique.
- `@@unique([userId, title])`: the same user can't add the same title twice, but different users can own the same game.
- `status` is a PostgreSQL enum.

The full schema is in [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).

---

## Screen-flow diagram

```mermaid
flowchart TD
    Start(["App opens"]) --> Check{"Saved token valid?<br/>GET /auth/me"}
    Check -->|"no"| Login
    Check -->|"yes"| Home

    subgraph Auth["Logged out"]
        Login["Sign in"] <--> Register["Create account"]
    end

    Login -->|"POST /auth/login"| Home
    Register -->|"POST /auth/register"| Home

    subgraph Tabs["Logged in: bottom tabs"]
        Home["Home<br/>stats, playing, recent"]
        News["News<br/>Deals and news for your games"]
        Library["Library<br/>search, status filter, sort<br/>GET /games"]
        Profile["Profile<br/>milestones, insights"]
    end

    Home -->|"See all (opens a filter) / Open Library"| Library
    Home -->|"tap a game"| Details
    Library -->|"+ Add Game"| Form["Add / Edit Game form"]
    Library -->|"tap a game"| Details["Game details<br/>GET /games/:id"]
    Details -->|"Edit game"| Form
    Details -->|"Delete + confirm: DELETE /games/:id"| Library
    Form -->|"Find on Steam"| Steam["Steam search"]
    Steam -->|"pick a game"| Form
    Form -->|"Add: POST /games"| Library
    Form -->|"Save: PUT /games/:id"| Details
    Profile -->|"settings icon"| Settings["Settings<br/>incl. connection test<br/>GET /health"]
    Profile -->|"Log out + confirm"| Login
    Tabs -.->|"token rejected (401):<br/>'session expired' message"| Login
```

---

## Screenshots

> TODO: add screenshots to `docs/screenshots/` with these file names. Each one appears below when it exists.

| Login | Register (invalid input) | Home |
|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register-error.png) | ![Home](docs/screenshots/home.png) |

| Library | Add / Edit game | Search / filter |
|---|---|---|
| ![Library](docs/screenshots/library.png) | ![Game form](docs/screenshots/game-form.png) | ![Filter](docs/screenshots/library-filter.png) |

| News / Deals | Profile | Settings |
|---|---|---|
| ![News](docs/screenshots/news.png) | ![Profile](docs/screenshots/profile.png) | ![Settings](docs/screenshots/settings.png) |

---

## Testing environment

> TODO: fill in what you used.

- **Platform / device:** e.g. Android 15 on a Pixel 7, or an Android Studio emulator (API 35)
- **Expo environment:** e.g. Expo Go, Expo SDK 58, started with `npx expo start`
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

> TODO: review and rewrite this in your own words so it describes how **you** used AI.

I used Claude Code (Anthropic) as a coding assistant while extending this project. I asked it to plan the work as small steps and to implement them one at a time, including the Express routes, Zod schemas, Prisma schema, auth middleware, API client and the Context changes. It also helped write this README. I reviewed, ran and tested each step myself, and made every Git commit manually. I can explain how the submitted code works, including the Prisma relationship, route validation, token verification, ownership checks and how the app shares login state.

---

## Creating the submission ZIP

`git archive` packs exactly the committed files. It leaves out `node_modules`, `.expo`, `.env`, `.git` and the generated Prisma Client, because those aren't committed. Run it after your final commit, from the repository root:

```bash
git archive --format=zip -o GameLibrarian-submission.zip HEAD
```

The ZIP then matches the submitted commit.
