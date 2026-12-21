import { Alert, Platform } from "react-native";

// Asks the user to confirm a destructive action. Resolves to true if they agree.
// `cancelText` names the button that backs out (only on phones: the browser's confirm()
// always shows OK and Cancel).
// Alert.alert has no buttons on the web, so the web build uses the browser's confirm().
export default function confirmAction({ title, message, confirmText = "OK", cancelText = "Cancel" }) {
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancelText, style: "cancel", onPress: () => resolve(false) },
        { text: confirmText, style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
