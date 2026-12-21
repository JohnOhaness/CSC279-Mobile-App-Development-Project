// Fills the database with demo users and their game libraries.
// Run with:  npm run db:seed   (or: npx prisma db seed)
//
// Safe to run more than once: each demo user is created or updated by email, and their
// games are replaced with the list below. Accounts that aren't in this file are not touched.
import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Every demo account uses this password (it meets the app's password rules).
const DEMO_PASSWORD = "Password123!";

// Games the demo libraries pick from. Steam ids are real, so News and Deals work for them.
const CATALOG = {
  hades: { title: "Hades", platform: "Steam", steamAppId: 1145360 },
  hades2: { title: "Hades II", platform: "Steam", steamAppId: 1145350 },
  portal2: { title: "Portal 2", platform: "Steam", steamAppId: 620 },
  stardew: { title: "Stardew Valley", platform: "Steam", steamAppId: 413150 },
  hollowKnight: { title: "Hollow Knight", platform: "Steam", steamAppId: 367520 },
  silksong: { title: "Hollow Knight: Silksong", platform: "Steam", steamAppId: 1030300 },
  celeste: { title: "Celeste", platform: "Steam", steamAppId: 504230 },
  witcher3: { title: "The Witcher 3: Wild Hunt", platform: "Steam", steamAppId: 292030 },
  eldenRing: { title: "Elden Ring", platform: "Steam", steamAppId: 1245620 },
  bg3: { title: "Baldur's Gate 3", platform: "Steam", steamAppId: 1086940 },
  cyberpunk: { title: "Cyberpunk 2077", platform: "Steam", steamAppId: 1091500 },
  terraria: { title: "Terraria", platform: "Steam", steamAppId: 105600 },
  deadCells: { title: "Dead Cells", platform: "Steam", steamAppId: 588650 },
  rdr2: { title: "Red Dead Redemption 2", platform: "Steam", steamAppId: 1174180 },
  disco: { title: "Disco Elysium", platform: "Steam", steamAppId: 632470 },
  slayTheSpire: { title: "Slay the Spire", platform: "Steam", steamAppId: 646570 },
  sekiro: { title: "Sekiro: Shadows Die Twice", platform: "Steam", steamAppId: 814380 },
  outerWilds: { title: "Outer Wilds", platform: "Steam", steamAppId: 753640 },
  factorio: { title: "Factorio", platform: "Steam", steamAppId: 427520 },
  rimworld: { title: "RimWorld", platform: "Steam", steamAppId: 294100 },
  subnautica: { title: "Subnautica", platform: "Steam", steamAppId: 264710 },
  inscryption: { title: "Inscryption", platform: "Steam", steamAppId: 1092790 },
  vampireSurvivors: { title: "Vampire Survivors", platform: "Steam", steamAppId: 1794680 },
  lethalCompany: { title: "Lethal Company", platform: "Steam", steamAppId: 1966720 },
  balatro: { title: "Balatro", platform: "Steam", steamAppId: 2379780 },
  mhw: { title: "Monster Hunter: World", platform: "Steam", steamAppId: 582010 },
  persona5: { title: "Persona 5 Royal", platform: "Steam", steamAppId: 1687950 },
  itTakesTwo: { title: "It Takes Two", platform: "Steam", steamAppId: 1426210 },
  drg: { title: "Deep Rock Galactic", platform: "Steam", steamAppId: 548430 },
  cs2: { title: "Counter-Strike 2", platform: "Steam", steamAppId: 730 },
  zeldaTotk: { title: "The Legend of Zelda: Tears of the Kingdom", platform: "Switch" },
  marioWonder: { title: "Super Mario Bros. Wonder", platform: "Switch" },
  godOfWar: { title: "God of War Ragnarok", platform: "PlayStation" },
  spiderMan2: { title: "Marvel's Spider-Man 2", platform: "PlayStation" },
  forza: { title: "Forza Horizon 5", platform: "Xbox" },
  genshin: { title: "Genshin Impact", platform: "Mobile" },
};

// Each entry: [catalog key, status, hours played, days since it was added, extra fields].
// For completed games, `doneDaysAgo` sets when it was finished.
const USERS = [
  {
    email: "alex@example.com",
    games: [
      ["eldenRing", "completed", 142, 170, { doneDaysAgo: 95, allAchievements: true, notes: "Malenia took 60 tries." }],
      ["sekiro", "completed", 48, 160, { doneDaysAgo: 120 }],
      ["hollowKnight", "completed", 61, 150, { doneDaysAgo: 30, allAchievements: true }],
      ["silksong", "playing", 22, 40, { notes: "Act 2 so far." }],
      ["bg3", "playing", 75, 60],
      ["witcher3", "backlog", null, 140],
      ["rdr2", "backlog", 6, 110, { notes: "Started, want to restart properly." }],
      ["mhw", "dropped", 14, 130],
      ["hades2", "wishlist", null, 12],
      ["persona5", "wishlist", null, 8],
    ],
  },
  {
    email: "sam@example.com",
    games: [
      ["stardew", "playing", 210, 175, { notes: "Year 4, working on Ginger Island." }],
      ["terraria", "completed", 120, 165, { doneDaysAgo: 70 }],
      ["celeste", "completed", 18, 90, { doneDaysAgo: 20, allAchievements: true }],
      ["subnautica", "backlog", null, 80],
      ["outerWilds", "wishlist", null, 15],
      ["marioWonder", "completed", 25, 55, { doneDaysAgo: 10 }],
      ["zeldaTotk", "playing", 64, 35],
    ],
  },
  {
    email: "jordan@example.com",
    games: [
      ["cs2", "playing", 830, 178],
      ["drg", "playing", 96, 120, { notes: "Rock and stone!" }],
      ["lethalCompany", "completed", 30, 100, { doneDaysAgo: 45 }],
      ["itTakesTwo", "completed", 14, 75, { doneDaysAgo: 60, notes: "Played co-op with my brother." }],
      ["cyberpunk", "backlog", 3, 50],
      ["forza", "dropped", 11, 140],
      ["balatro", "wishlist", null, 5],
    ],
  },
  {
    email: "taylor@example.com",
    games: [
      ["slayTheSpire", "completed", 180, 172, { doneDaysAgo: 140, allAchievements: true }],
      ["balatro", "playing", 55, 45],
      ["inscryption", "completed", 16, 85, { doneDaysAgo: 50 }],
      ["hades", "completed", 70, 130, { doneDaysAgo: 25 }],
      ["deadCells", "backlog", null, 65],
      ["vampireSurvivors", "dropped", 9, 95],
      ["hades2", "playing", 30, 20],
      ["disco", "wishlist", null, 10],
    ],
  },
  {
    email: "morgan@example.com",
    games: [
      ["factorio", "playing", 400, 176, { notes: "The factory must grow." }],
      ["rimworld", "completed", 150, 158, { doneDaysAgo: 80 }],
      ["subnautica", "completed", 40, 120, { doneDaysAgo: 35 }],
      ["outerWilds", "backlog", null, 70],
      ["portal2", "completed", 12, 40, { doneDaysAgo: 6, allAchievements: true }],
    ],
  },
  {
    email: "riley@example.com",
    games: [
      ["godOfWar", "completed", 38, 168, { doneDaysAgo: 110 }],
      ["spiderMan2", "completed", 27, 120, { doneDaysAgo: 4 }],
      ["persona5", "playing", 88, 90],
      ["genshin", "dropped", 45, 150],
      ["rdr2", "backlog", null, 60],
      ["eldenRing", "wishlist", null, 25],
    ],
  },
  {
    email: "casey@example.com",
    games: [
      ["witcher3", "playing", 35, 30],
      ["cyberpunk", "completed", 90, 140, { doneDaysAgo: 15 }],
      ["disco", "completed", 32, 100, { doneDaysAgo: 55 }],
      ["bg3", "backlog", null, 20],
      ["celeste", "wishlist", null, 3],
    ],
  },
  // An account with an empty library, to show the empty-state screens.
  { email: "jamie@example.com", games: [] },
];

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days) => new Date(Date.now() - days * DAY);
const coverUrl = (steamAppId) =>
  steamAppId
    ? `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${steamAppId}/capsule_sm_120.jpg`
    : null;

function toGame([key, status, hoursPlayed, addedDaysAgo, extra = {}]) {
  const base = CATALOG[key];
  if (!base) throw new Error(`Unknown catalog key "${key}" in seed.js`);
  const completed = status === "completed";
  return {
    title: base.title,
    platform: base.platform,
    steamAppId: base.steamAppId ?? null,
    coverUrl: coverUrl(base.steamAppId),
    status,
    hoursPlayed,
    notes: extra.notes ?? "",
    allAchievements: completed && extra.allAchievements === true,
    completedAt: completed ? daysAgo(extra.doneDaysAgo ?? addedDaysAgo / 2) : null,
    createdAt: daysAgo(addedDaysAgo),
  };
}

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const { email, games } of USERS) {
    const user = await prisma.user.upsert({
      where: { email },
      update: { passwordHash },
      create: { email, passwordHash },
    });

    // Replace this user's games so running the seed again gives the same data.
    await prisma.$transaction([
      prisma.game.deleteMany({ where: { userId: user.id } }),
      prisma.game.createMany({ data: games.map((g) => ({ ...toGame(g), userId: user.id })) }),
    ]);

    console.log(`  ${email.padEnd(22)} ${games.length} games`);
  }

  console.log(`\nSeeded ${USERS.length} users. Password for every demo account: ${DEMO_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
