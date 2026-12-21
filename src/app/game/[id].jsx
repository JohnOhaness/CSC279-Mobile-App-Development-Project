import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AppButton from "../../components/AppButton";
import AppScreen from "../../components/AppScreen";
import confirmAction from "../../components/confirmAction";
import GameFormModal from "../../components/GameFormModal";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import { useLibrary } from "../../library/LibraryContext";
import { fetchNews } from "../../library/steamDeals";
import { colors } from "../../theme/colors";

const ACHIEVEMENT_ICON = require("../../../assets/icons/achievement-placeholder.png");

// Steam's wide banner image for a game, or null for games that aren't on Steam.
const bannerUrl = (steamAppId) =>
  steamAppId
    ? `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${steamAppId}/header.jpg`
    : null;

const formatDate = (timestamp) =>
  timestamp
    ? new Date(timestamp).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "—";

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// Shows one game, loaded from the API with GET /api/games/:id.
export default function GameDetails() {
  const { id } = useLocalSearchParams();
  const gameId = Number(id);
  const router = useRouter();
  const { token } = useAuth();
  const { settings } = useSettings();
  const { games, loadGame, updateGame, deleteGame, setNotice } = useLibrary();

  const [fetched, setFetched] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // { message, notFound }
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState(null); // { text, isError }

  // Prefer the copy in the shared list: it updates straight away after an edit.
  const game = games.find((g) => g.id === gameId) ?? fetched;

  // `loading` starts as true, so the first load doesn't need to set it.
  const load = useCallback(async () => {
    try {
      setFetched(await loadGame(gameId));
    } catch (e) {
      // 404: deleted, or it belongs to someone else. 400: the id in the link isn't valid.
      setError({ message: e.message, notFound: e.status === 404 || e.status === 400 });
    } finally {
      setLoading(false);
    }
    // loadGame is recreated on every render, so only reload when the id changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId]);

  useEffect(() => {
    load();
  }, [load]);

  // The "Try again" button.
  function retry() {
    setLoading(true);
    setError(null);
    load();
  }

  // Latest Steam news for this game. `forKey` records which request the result belongs
  // to, so the news counts as loading until the result for the current request arrives.
  const steamAppId = game?.steamAppId;
  const newsKey = steamAppId ? `${steamAppId}:${settings.englishOnly}` : null;
  const [news, setNews] = useState({ forKey: null, items: [], error: "" });
  const newsLoading = newsKey !== null && news.forKey !== newsKey;
  useEffect(() => {
    if (!steamAppId) return;
    let active = true;
    const key = `${steamAppId}:${settings.englishOnly}`;
    fetchNews([{ appId: steamAppId, title: "" }], 3, settings.englishOnly, token)
      .then((items) => active && setNews({ forKey: key, items, error: "" }))
      .catch(() => active && setNews({ forKey: key, items: [], error: "Couldn't load news from Steam." }));
    return () => {
      active = false;
    };
  }, [steamAppId, settings.englishOnly, token]);

  // Hide the confirmation after a few seconds.
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [message]);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/library");
  }

  async function handleSave(data) {
    await updateGame(game.id, data); // errors are shown inside the form
    setEditing(false);
    setMessage({ text: `Saved changes to "${data.title}".` });
  }

  async function handleDelete() {
    const confirmed = await confirmAction({
      title: "Delete game?",
      message: `"${game.title}" will be removed from your library.`,
      confirmText: "Delete",
    });
    if (!confirmed) return;
    try {
      await deleteGame(game.id);
      setEditing(false);
      setNotice({ text: `Removed "${game.title}".` }); // shown on the Library screen
      goBack();
    } catch (e) {
      setEditing(false);
      setMessage({ text: e.message, isError: true });
    }
  }

  if (error?.notFound || (!game && !loading)) {
    return (
      <AppScreen centered>
        <Stack.Screen options={{ title: "Game not found" }} />
        <Text style={styles.centerTitle}>Game not found</Text>
        <Text style={styles.centerText}>
          {error?.notFound
            ? "This game isn't in your library. It may have been deleted."
            : error?.message ?? "Something went wrong."}
        </Text>
        {!error?.notFound ? <AppButton text="Try again" onPress={retry} /> : null}
        <AppButton text="Back to library" onPress={goBack} />
      </AppScreen>
    );
  }

  if (!game) {
    return (
      <AppScreen centered>
        <Stack.Screen options={{ title: "Loading..." }} />
        <ActivityIndicator color={colors.primary} size="large" />
      </AppScreen>
    );
  }

  const banner = bannerUrl(game.steamAppId);

  return (
    <AppScreen>
      <Stack.Screen options={{ title: game.title }} />

      {banner ? (
        <Image source={{ uri: banner }} style={styles.banner} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[styles.banner, styles.bannerPlaceholder]}>
          <Text style={styles.bannerLetter}>{game.title[0]?.toUpperCase() ?? "?"}</Text>
        </View>
      )}

      <Text accessibilityRole="header" style={styles.title}>
        {game.title}
      </Text>
      <View style={styles.tags}>
        <View style={[styles.badge, { backgroundColor: colors.status[game.status] }]}>
          <Text style={styles.badgeText}>{game.status}</Text>
        </View>
        <Text style={styles.platform}>{game.platform || "No platform"}</Text>
        {loading ? <ActivityIndicator color={colors.primary} size="small" /> : null}
      </View>

      {message ? (
        <Text accessibilityRole="alert" style={[styles.banner2, message.isError && styles.banner2Error]}>
          {message.text}
        </Text>
      ) : null}
      {error && !error.notFound ? (
        <Text accessibilityRole="alert" style={[styles.banner2, styles.banner2Error]}>
          Showing saved data. {error.message}
        </Text>
      ) : null}

      <View style={styles.stats}>
        <Stat label="Hours played" value={game.hoursPlayed == null ? "—" : `${game.hoursPlayed} h`} />
        <Stat label="Added" value={formatDate(game.addedAt)} />
        <Stat label="Completed" value={formatDate(game.completedAt)} />
      </View>

      {game.allAchievements ? (
        <View style={styles.achievementRow}>
          <Image source={ACHIEVEMENT_ICON} style={styles.achievementIcon} resizeMode="contain" />
          <Text style={styles.achievementText}>All achievements collected</Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Notes</Text>
      <View style={styles.card}>
        <Text style={game.notes ? styles.notes : styles.muted}>{game.notes || "No notes yet."}</Text>
      </View>

      <AppButton text="Edit game" onPress={() => setEditing(true)} style={styles.editButton} />
      <AppButton text="Delete game" onPress={handleDelete} style={styles.deleteButton} />

      {game.steamAppId ? (
        <>
          <Text style={styles.sectionTitle}>Latest news</Text>
          {newsLoading ? <ActivityIndicator color={colors.primary} /> : null}
          {news.error ? <Text style={styles.muted}>{news.error}</Text> : null}
          {!newsLoading && !news.error && news.items.length === 0 ? (
            <Text style={styles.muted}>No recent news for this game.</Text>
          ) : null}
          {news.items.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="link"
              style={styles.card}
              onPress={() => Linking.openURL(item.url).catch(() => {})}
            >
              <Text style={styles.newsTitle}>{item.title}</Text>
              {item.snippet ? (
                <Text style={styles.muted} numberOfLines={2}>
                  {item.snippet}
                </Text>
              ) : null}
              <Text style={styles.newsDate}>{new Date(item.date * 1000).toLocaleDateString()}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      <GameFormModal
        visible={editing}
        game={game}
        onClose={() => setEditing(false)}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  banner: { width: "100%", aspectRatio: 460 / 215, borderRadius: 14, backgroundColor: colors.border },
  bannerPlaceholder: { alignItems: "center", justifyContent: "center" },
  bannerLetter: { fontSize: 56, fontWeight: "700", color: colors.primary },
  title: { fontSize: 26, fontWeight: "700", color: colors.primary, marginTop: 14 },
  tags: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: colors.onPrimary, fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
  platform: { color: colors.textMuted, fontSize: 14 },
  banner2: {
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    overflow: "hidden",
    color: colors.text,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.status.completed,
  },
  banner2Error: { borderColor: colors.status.dropped, color: colors.status.dropped },
  stats: { flexDirection: "row", gap: 8, marginTop: 16 },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  statValue: { fontSize: 15, fontWeight: "700", color: colors.text },
  statLabel: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  achievementRow: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  achievementIcon: { width: 24, height: 24, marginRight: 8 },
  achievementText: { color: colors.text, fontWeight: "600" },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: colors.text, marginTop: 20, marginBottom: 8 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  notes: { color: colors.text, fontSize: 15, lineHeight: 21 },
  muted: { color: colors.textMuted, fontSize: 14 },
  editButton: { marginTop: 14 },
  deleteButton: { backgroundColor: colors.status.dropped },
  newsTitle: { fontSize: 15, fontWeight: "600", color: colors.text, marginBottom: 4 },
  newsDate: { fontSize: 12, color: colors.textMuted, marginTop: 6 },
  centerTitle: { fontSize: 20, fontWeight: "700", color: colors.primary, marginBottom: 6, textAlign: "center" },
  centerText: { fontSize: 14, color: colors.textMuted, marginBottom: 16, textAlign: "center" },
});
