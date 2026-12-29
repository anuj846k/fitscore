import { ActivityIndicator, Linking, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { SITE } from "~/lib/site";
import { colors } from "~/lib/theme";
import type { WebPageProps } from "./web-page-props";

/** A page of the FitScore website inside the app. It may use the camera, the microphone and sound. */
export function WebPage({ path, title, onMessage, onProblem }: WebPageProps) {
  return (
    <WebView
      accessibilityLabel={title}
      source={{ uri: SITE + path }}
      onMessage={(e) => onMessage?.(e.nativeEvent.data)}
      onError={() => onProblem("offline")}
      onHttpError={() => onProblem("unavailable")}
      onRenderProcessGone={() => onProblem("crashed")}
      onContentProcessDidTerminate={() => onProblem("crashed")}
      startInLoadingState
      renderLoading={() => (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.accent} accessibilityLabel="Loading" />
        </View>
      )}
      // Other sites open in the browser, so they never get the camera of the app.
      onShouldStartLoadWithRequest={({ url }) => {
        if (url === SITE || url.startsWith(`${SITE}/`)) return true;
        void Linking.openURL(url).catch(() => {});
        return false;
      }}
      mediaPlaybackRequiresUserAction={false}
      allowsInlineMediaPlayback
      mediaCapturePermissionGrantType="grantIfSameHostElseDeny"
      overScrollMode="never"
      bounces={false}
      style={styles.page}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  loading: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
});
