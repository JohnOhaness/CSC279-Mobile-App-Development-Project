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
import confirmAction from "../../components/confirmAction";
import GameCard from "../../components/GameCard";
import GameFormModal from "../../components/GameFormModal";
import StatusChips from "../../components/StatusChips";
import { STATUSES, useLibrary } from "../../library/LibraryContext";
import { colors } from "../../theme/colors";

const FILTERS = ["all", ...STATUSES];

export default function Library() {
  const { games, loaded, loading, error, refresh, addGame, updateGame, deleteGame } =
    useLibrary();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // the game being edited, or null when adding
  const [notice, setNotice] = useState(null); // { text, isError } shown above the list

  // Hide the confirmation message after a few seconds.
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const visibleGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((g) => {
      const matchesStatus = filter === "all" || g.status === filter;
      const matchesSearch = q.length === 0 || g.title.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [games, query, filter]);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(game) {
    setEditing(game);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
  }

  // Called by the form. If the API rejects the change, the error is thrown back
  // to the form, which keeps the user's input and shows the message.
  async function handleSave(data) {
    if (editing) {
      await updateGame(editing.id, data);
      setNotice({ text: `Saved changes to "${data.title}".` });
    } else {
      await addGame(data);
      setNotice({ text: `Added "${data.title}" to your library.` });
    }
    closeForm();
  }

  async function handleDelete(game) {
    const confirmed = await confirmAction({
      title: "Delete game?",
      message: `"${game.title}" will be removed from your library.`,
      confirmText: "Delete",
    });
    if (!confirmed) return;
    try {
      await deleteGame(game.id);
      closeForm();
      setNotice({ text: `Removed "${game.title}".` });
    } catch (e) {
      closeForm();
      setNotice({ text: e.message, isError: true });
    }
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
        <StatusChips options={FILTERS} selected={filter} onSelect={setFilter} />
        <AppButton
          text="+ Add Game"
          onPress={openAdd}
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
          <GameCard game={item} onPress={() => openEdit(item)} />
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
        game={editing}
        onClose={closeForm}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  centered: { justifyContent: "center", alignItems: "center", padding: 24 },
  top: { paddingHorizontal: 16, paddingTop: 12 },
  addButton: { marginTop: 12 },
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
