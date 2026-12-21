import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";

// A row of tappable chips. Used for the status filter and the status picker.
// wrap = true  -> chips wrap onto several lines (good for forms)
// wrap = false -> one horizontally scrolling row (good for filters)
// counts = { option: number } (optional) shows how many games each chip matches
// labels = { option: "Text" } (optional) shows different text than the option value
// dotColors = { option: color } (optional) shows a colored dot before the text
export default function StatusChips({
  options,
  selected,
  onSelect,
  wrap = false,
  counts,
  labels,
  dotColors,
}) {
  const chips = options.map((option) => {
    const isSelected = option === selected;
    const label = labels?.[option] ?? option;
    const count = counts?.[option];
    const dot = dotColors?.[option];
    return (
      <Pressable
        key={option}
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={count == null ? label : `${label}, ${count} games`}
        onPress={() => onSelect(option)}
        style={[styles.chip, isSelected && styles.chipSelected]}
      >
        {dot ? (
          <View
            style={[
              styles.dot,
              { backgroundColor: dot },
              isSelected && styles.dotSelected, // stays visible on the purple chip
            ]}
          />
        ) : null}
        <Text
          style={[
            styles.chipText,
            !labels?.[option] && styles.capitalize,
            isSelected && styles.chipTextSelected,
          ]}
        >
          {label}
        </Text>
        {count == null ? null : (
          <Text style={[styles.count, isSelected && styles.countSelected]}>
            {count}
          </Text>
        )}
      </Pressable>
    );
  });

  if (wrap) return <View style={styles.wrap}>{chips}</View>;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollRow}
    >
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  scrollRow: { flexDirection: "row", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: { fontSize: 14, color: colors.text },
  capitalize: { textTransform: "capitalize" },
  chipTextSelected: { color: colors.onPrimary, fontWeight: "600" },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotSelected: { borderWidth: 1.5, borderColor: colors.onPrimary },
  count: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textMuted,
    backgroundColor: colors.border,
    borderRadius: 9,
    minWidth: 18,
    paddingHorizontal: 5,
    textAlign: "center",
    overflow: "hidden",
  },
  countSelected: { color: colors.primary, backgroundColor: colors.onPrimary },
});
