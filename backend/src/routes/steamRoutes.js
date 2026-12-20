import { Router } from "express";
import * as z from "zod";
import requireAuth from "../middleware/requireAuth.js";
import validate from "../middleware/validate.js";
import HttpError from "../utils/HttpError.js";

// Steam's public endpoints don't send CORS headers, so a browser (the Expo web build)
// isn't allowed to call them directly. The app asks this API instead, and the server
// fetches from Steam. Only these fixed Steam URLs can be reached, so this is not an open proxy.
const STEAM = {
  searchResults: "https://store.steampowered.com/search/results/",
  storeSearch: "https://store.steampowered.com/api/storesearch/",
  appDetails: "https://store.steampowered.com/api/appdetails",
  news: "https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/",
};

const router = Router();
router.use(requireAuth);

async function fetchSteam(url, params) {
  let response;
  try {
    response = await fetch(`${url}?${new URLSearchParams(params)}`, {
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new HttpError(502, "Steam is not responding right now. Please try again later.");
  }
  if (!response.ok) {
    throw new HttpError(502, `Steam responded with an error (${response.status}).`);
  }
  try {
    return await response.json();
  } catch {
    throw new HttpError(502, "Steam sent a response that could not be read.");
  }
}

const term = z.string().trim().max(100, { error: "Search is too long." });
const country = z
  .string()
  .regex(/^[a-z]{2}$/, { error: "Region must be a two-letter country code." })
  .default("us");

// GET /api/steam/search?term=hades&start=0 - one page of Steam games (top sellers when term is empty).
router.get(
  "/search",
  validate(z.object({ term: term.default(""), start: z.coerce.number().int().min(0).max(10000).default(0) }), "query"),
  async (req, res) => {
    const { term, start } = req.validated.query;
    const params = { json: 1, start, count: 50, category1: 998, l: "english", cc: "us" };
    if (term) params.term = term;
    else params.filter = "topsellers";
    res.json({ success: true, data: await fetchSteam(STEAM.searchResults, params) });
  },
);

// GET /api/steam/suggest?term=hades - Steam's quick title search (about 10 results).
router.get(
  "/suggest",
  validate(z.object({ term: term.min(1, { error: "Enter a search term." }) }), "query"),
  async (req, res) => {
    const params = { term: req.validated.query.term, l: "english", cc: "us" };
    res.json({ success: true, data: await fetchSteam(STEAM.storeSearch, params) });
  },
);

// GET /api/steam/prices?appids=1145360,620&cc=gb - store prices for up to 50 games.
router.get(
  "/prices",
  validate(
    z.object({
      appids: z.string().regex(/^\d+(,\d+){0,49}$/, { error: "appids must be up to 50 comma-separated Steam app ids." }),
      cc: country,
    }),
    "query",
  ),
  async (req, res) => {
    const { appids, cc } = req.validated.query;
    const params = { appids, filters: "price_overview", cc };
    res.json({ success: true, data: await fetchSteam(STEAM.appDetails, params) });
  },
);

// GET /api/steam/news?appid=1145360&count=8 - recent news posts for one game.
router.get(
  "/news",
  validate(
    z.object({
      appid: z.coerce.number().int().positive({ error: "appid must be a Steam app id." }),
      count: z.coerce.number().int().min(1).max(20).default(8),
    }),
    "query",
  ),
  async (req, res) => {
    const { appid, count } = req.validated.query;
    const params = { appid, count, maxlength: 300 };
    res.json({ success: true, data: await fetchSteam(STEAM.news, params) });
  },
);

export default router;
