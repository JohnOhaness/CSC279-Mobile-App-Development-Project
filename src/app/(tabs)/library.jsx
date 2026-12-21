import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AppButton from "../../components/AppButton";
import AppTextInput from "../../components/AppTextInput";
import GameCard from "../../components/GameCard";
import GameFormModal from "../../components/GameFormModal";
import StatusChips from "../../components/StatusChips";
import { STATUSES, useLibrary } from "../../library/LibraryContext";
import { colors } from "../../theme/colors";

const FILTERS = ["all", ...STATUSES];

// Sort orders for the list.
const SORTS = ["newest", "title", "hours"];
const SORT_LABELS = { newest: "Newest", title: "A–Z", hours: "Most played" };
const SORTERS = {
  newest: (a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0),
  title: (a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }),
  hours: (a, b) => (b.hoursPlayed ?? -1) - (a.hoursPlayed ?? -1),
};

export default function Library() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { games, loaded, loading, error, refresh, addGame, notice, setNotice } = useLibrary();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [formOpen, setFormOpen] = useState(false);

  // Links such as Home's "See all" open the Library on a filter (/library?status=playing).
  // The tab stays mounted, so apply the values when they arrive, then remove them
  // from the address so the same link works again next time.
  useEffect(() => {
    const { status, sort: sortParam } = params;
    if (!status && !sortParam) return;
    if (FILTERS.includes(status)) setFilter(status);
    if (SORTS.includes(sortParam)) setSort(sortParam);
    setQuery("");
    router.setParams({ status: undefined, sort: undefined });
  }, [params, router]);

  // Hide the confirmation message after a few seconds. It lives in LibraryContext so
  // the details screen can leave one here after deleting a game.
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice, setNotice]);

  const visibleGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games
      .filter((g) => {
        const matchesStatus = filter === "all" || g.status === filter;
        const matchesSearch = q.length === 0 || g.title.toLowerCase().includes(q);
        return matchesStatus && matchesSearch;
      })
      .sort(SORTERS[sort]);
  }, [games, query, filter, sort]);

  // How many games each filter chip would show.
  const counts = useMemo(() => {
    const result = { all: games.length };
    for (const status of STATUSES) result[status] = 0;
    for (const g of games) result[g.status] = (result[g.status] ?? 0) + 1;
    return result;
  }, [games]);

  // Viewing, editing and deleting a game happen on its details screen.
  const openDetails = (game) => router.push(`/game/${game.id}`);

  // Called by the Add form. If the API rejects the game, the error is thrown back
  // to the form, which keeps the user's input and shows the message.
  async function handleAdd(data) {
    await addGame(data);
    setNotice({ text: `Added "${data.title}" to your library.` });
    setFormOpen(false);
  }

  // First load still running, or it failed before anything was shown.
  if (!loaded) {
    return (
      <View style={[styles.screen, styles.centered]}>
        {error ? (
          <>
            <Text style={styles.errorTitle}>Couldn't load your library</Text>
            <Text style={styles.errorText}>{error}</Text>
            <AppButton
              text={loading ? "Retrying..." : "Try again"}
              disabled={loading}
              onPress={refresh}
            />
          </>
        ) : (
          <>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.loadingText}>Loading your library...</Text>
          </>
        )}
      </View>
    );
  }

  const banner = notice ?? (error ? { text: error, isError: true } : null);

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <AppTextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search your games"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <StatusChips
          options={FILTERS}
          selected={filter}
          onSelect={setFilter}
          counts={counts}
          dotColors={colors.status}
        />
        <View style={styles.sortRow}>
          <Text style={styles.sortLabel}>Sort</Text>
          <StatusChips
            options={SORTS}
            selected={sort}
            onSelect={setSort}
            labels={SORT_LABELS}
          />
        </View>
        <AppButton
          text="+ Add Game"
          onPress={() => setFormOpen(true)}
          style={styles.addButton}
        />
        {banner ? (
          <Text
            accessibilityRole="alert"
            style={[styles.banner, banner.isError && styles.bannerError]}
          >
            {banner.text}
          </Text>
        ) : null}
      </View>

      <FlatList
        data={visibleGames}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <GameCard game={item} onPress={() => openDetails(item)} />
        )}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={refresh}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {games.length === 0
              ? "No games yet. Tap + Add Game to get started."
              : "No games match your search or filter."}
          </Text>
        }
      />

      <GameFormModal
        visible={formOpen}
        game={null}
        onClose={() => setFormOpen(false)}
        onSave={handleAdd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  centered: { justifyContent: "center", alignItems: "center", padding: 24 },
  top: { paddingHorizontal: 16, paddingTop: 12 },
  addButton: { marginTop: 12 },
  sortRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  sortLabel: { color: colors.textMuted, fontSize: 13, fontWeight: "600" },
  list: { padding: 16, paddingTop: 8, flexGrow: 1 },
  empty: {
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 40,
    fontSize: 15,
  },
  loadingText: { color: colors.textMuted, marginTop: 12 },
  errorTitle: { color: colors.primary, fontSize: 18, fontWeight: "700", marginBottom: 6 },
  errorText: { color: colors.textMuted, textAlign: "center", marginBottom: 16 },
  banner: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    overflow: "hidden",
    color: colors.text,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.status.completed,
  },
  bannerError: { borderColor: colors.status.dropped, color: colors.status.dropped },
});
