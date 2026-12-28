import { Linking } from "react-native";
import { WebView } from "react-native-webview";
import { SITE } from "~/lib/site";
import { colors } from "~/lib/theme";
import type { WebPageProps } from "./web-page-props";

/** A page of the FitScore website inside the app. It may use the camera, the microphone and sound. */
export function WebPage({ path, title, onMessage, onError }: WebPageProps) {
  return (
    <WebView
      accessibilityLabel={title}
      source={{ uri: SITE + path }}
      onMessage={(e) => onMessage?.(e.nativeEvent.data)}
      onError={onError}
      onHttpError={onError}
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
      style={{ flex: 1, backgroundColor: colors.bg }}
    />
  );
}
